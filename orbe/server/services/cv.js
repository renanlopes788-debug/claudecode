import path from 'node:path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { config } from '../config.js';
import { CV } from '../lib/cv-i18n.js';
import { today } from '../lib/util.js';
import { vacancyKeywords } from './matching.js';
import { storage } from './storage.js';

/* ------------------------------------------------------------------------
 * 1. Selection — choose and order the most relevant content for a target
 * ---------------------------------------------------------------------- */
const relevance = (text, keywords) => {
  if (!keywords.length) return 0;
  const t = String(text || '').toLowerCase();
  return keywords.reduce((s, k) => s + (t.includes(k) ? 1 : 0), 0);
};

export function buildCvData(full, { language = 'en', vacancy = null, company = null, shareUrl = null } = {}) {
  const L = CV[language] || CV.en;
  const p = full.profile || {};
  const kw = vacancyKeywords(vacancy);

  const experiences = full.experiences
    .map((e, i) => ({ e, rel: relevance(`${e.role} ${e.description} ${(e.tags || []).join(' ')}`, kw), i }))
    .sort((a, b) => b.rel - a.rel || a.i - b.i)
    .slice(0, 5)
    .sort((a, b) => (b.e.start_date || '').localeCompare(a.e.start_date || ''))
    .map(({ e, rel }) => ({ company: e.company, role: e.role, location: e.location, start: e.start_date, end: e.end_date, description: e.description, relevant: rel > 0 }));

  const t = today();
  const certifications = full.certifications
    .map((c) => ({ ...c, valid: !c.expires_at || c.expires_at >= t, rel: relevance(`${c.name} ${c.code}`, kw) }))
    .sort((a, b) => Number(b.valid) - Number(a.valid) || b.rel - a.rel)
    .slice(0, 8)
    .map((c) => ({ name: c.name, issuer: c.issuer, code: c.code, expires: c.expires_at, valid: c.valid }));

  const photos = full.portfolio
    .filter((x) => x.visibility === 'companies')
    .map((x, i) => ({ x, rel: relevance(`${x.title} ${x.material} ${x.description}`, kw), i }))
    .sort((a, b) => b.rel - a.rel || a.i - b.i)
    .slice(0, 4)
    .map(({ x }) => ({ id: x.id, title: x.title, material: x.material, size: x.size, location: x.location, thumbKey: x.thumb_key, imageKey: x.image_key }));

  const languages = full.languages.map((l) => ({
    name: L.langNames[l.language] || l.language.toUpperCase(),
    level: L.levels[l.level] || l.level,
    verified: l.source === 'orbe',
  }));

  return {
    language,
    labels: L,
    target: company ? { company: company.name, vacancy: vacancy?.title || null } : null,
    name: full.user.name,
    headline: p.headline || L.trades[p.trade] || '',
    trade: L.trades[p.trade] || '',
    location: [p.city, p.country].filter(Boolean).join(', '),
    email: full.user.email,
    phone: p.phone || '',
    summary: p.summary || '',
    years: p.years_experience,
    skills: [
      [L.processes, (p.welding_processes || []).join(' · ')],
      [L.positions, (p.welding_positions || []).join(' · ')],
      [L.standards, (p.standards || []).join(' · ')],
      [L.materials, (p.materials || []).map((m) => L.mat[m] || m).join(' · ')],
      [L.pipeSizes, p.pipe_size_min != null && p.pipe_size_max != null ? `${p.pipe_size_min}″ – ${p.pipe_size_max}″` : ''],
    ].filter(([, v]) => v),
    experiences,
    certifications,
    languages,
    photos,
    availability: [L.avail[p.availability], p.travel ? L.travel : null, p.relocation ? L.relocation : null, p.mobility_countries?.length ? `${L.countries}: ${p.mobility_countries.join(', ')}` : null].filter(Boolean),
    shareUrl,
    generatedAt: new Date().toISOString(),
  };
}

const fmtDate = (d, lang) => (d ? new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang, { month: 'short', year: 'numeric' }).format(new Date(d)) : '');
const range = (e, d) => `${fmtDate(e.start, d.language)} — ${e.end ? fmtDate(e.end, d.language) : d.labels.present}`;

/* ------------------------------------------------------------------------
 * 2. Web version (HTML) — same editorial language as the site
 * ---------------------------------------------------------------------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function renderCvHtml(d, template = 'atelier', { photoUrl = (p) => '' } = {}) {
  const L = d.labels;
  const sec = (title, body) => (body ? `<section><h2>${esc(title)}</h2>${body}</section>` : '');
  const exp = d.experiences.map((e) => `<article class="exp"><div class="when">${esc(range(e, d))}</div><div><h3>${esc(e.role)}</h3><p class="where">${esc([e.company, e.location].filter(Boolean).join(' · '))}</p>${e.description ? `<p>${esc(e.description)}</p>` : ''}</div></article>`).join('');
  const certs = d.certifications.map((c) => `<li><strong>${esc(c.name)}</strong>${c.issuer ? ` · ${esc(c.issuer)}` : ''}${c.expires ? ` <span class="${c.valid ? '' : 'expired'}">— ${c.valid ? L.valid : L.expired} ${esc(c.expires)}</span>` : ''}</li>`).join('');
  const langs = d.languages.map((l) => `<li><strong>${esc(l.name)}</strong> ${esc(l.level)}${l.verified ? ` <span class="badge">◯ ${esc(L.verified)}</span>` : ''}</li>`).join('');
  const skills = d.skills.map(([k, v]) => `<div class="kv"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const photos = d.photos.map((p) => `<figure><img src="${esc(photoUrl(p))}" alt="${esc(p.title)}" loading="lazy"><figcaption>${esc(p.title)}${p.material ? ` · ${esc(p.material)}` : ''}${p.size ? ` · ${esc(p.size)}` : ''}</figcaption></figure>`).join('');
  return `<!doctype html><html lang="${d.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.name)} — CV</title><meta name="robots" content="noindex">
<style>
:root{--ink:#0e0d0b;--paper:#f5f1ea;--bone:#ebe4d7;--sand:#d8ccb7;--muted:#6d665c;--navy:#0b1f44;--serif:'Fraunces Variable','Fraunces',Georgia,serif;--sans:'Inter Tight Variable','Inter Tight',Helvetica,Arial,sans-serif}
*{box-sizing:border-box}body{margin:0;background:${template === 'oficina' ? 'var(--ink)' : 'var(--bone)'};color:var(--ink);font:15px/1.6 var(--sans)}
.page{max-width:880px;margin:32px auto;background:var(--paper);padding:clamp(24px,6vw,64px)}
header{display:grid;gap:8px;padding-bottom:28px;border-bottom:1px solid var(--ink);margin-bottom:12px}
${template === 'oficina' ? 'header{background:var(--ink);color:var(--paper);margin:calc(-1*clamp(24px,6vw,64px)) calc(-1*clamp(24px,6vw,64px)) 24px;padding:clamp(24px,6vw,64px)}header .meta{color:#a8a093}' : ''}
.kicker{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
h1{font:300 clamp(40px,7vw,68px)/.95 var(--serif);letter-spacing:-.03em;margin:8px 0}
.meta{color:var(--muted);font-size:14px}
.target{display:inline-block;margin-top:8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;border:1px solid currentColor;border-radius:99px;padding:4px 12px}
section{display:grid;grid-template-columns:${template === 'linha' ? '1fr' : '170px 1fr'};gap:16px 32px;padding:24px 0;border-bottom:1px solid var(--sand)}
section h2{font:400 12px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin:4px 0 0}
${template === 'linha' ? 'section h2{font:300 28px var(--serif);letter-spacing:-.01em;text-transform:none;color:var(--ink)}' : ''}
section p{margin:0 0 8px}.summary{font:300 20px/1.45 var(--serif)}
.exp{display:grid;grid-template-columns:150px 1fr;gap:16px;padding:6px 0 14px}.exp h3{font:400 19px/1.2 var(--serif);margin:0}.where,.when{color:var(--muted);font-size:13px}
ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}.expired{color:#b4532a}.badge{font-size:11px;letter-spacing:.06em;color:var(--navy)}
.kv{display:grid;grid-template-columns:150px 1fr;gap:12px}.kv dt{color:var(--muted);font-size:13px}.kv dd{margin:0}dl{margin:0;display:grid;gap:6px}
.photos{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}figure{margin:0}figure img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:var(--bone)}figcaption{font-size:12px;color:var(--muted);margin-top:6px}
footer{padding-top:20px;font-size:12px;color:var(--muted);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}a{color:inherit}
@media(max-width:640px){section,.exp,.kv{grid-template-columns:1fr}.photos{grid-template-columns:1fr}}
@media print{body{background:#fff}.page{margin:0;max-width:none}}
</style></head><body><main class="page">
<header><span class="kicker">${esc(d.trade)}${d.years != null ? ` · ${d.years} ${esc(L.years)}` : ''}</span><h1>${esc(d.name)}</h1>
<div class="meta">${esc(d.headline)}${d.location ? ` · ${esc(d.location)}` : ''}</div>
<div class="meta">${esc(d.email)}${d.phone ? ` · ${esc(d.phone)}` : ''}</div>
${d.target ? `<span class="target">${esc(L.preparedFor)} ${esc(d.target.company)}${d.target.vacancy ? ` — ${esc(d.target.vacancy)}` : ''}</span>` : ''}</header>
${sec(L.profile, d.summary ? `<p class="summary">${esc(d.summary)}</p>` : '')}
${sec(L.skills, skills ? `<dl>${skills}</dl>` : '')}
${sec(L.experience, exp ? `<div>${exp}</div>` : '')}
${sec(L.certifications, certs ? `<ul>${certs}</ul>` : '')}
${sec(L.languages, langs ? `<ul>${langs}</ul>` : '')}
${sec(L.work, photos ? `<div class="photos">${photos}</div>` : '')}
${sec(L.availability, d.availability.length ? `<ul>${d.availability.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : '')}
<footer><span>ORBE · ${esc(d.generatedAt.slice(0, 10))}</span>${d.shareUrl ? `<a href="${esc(d.shareUrl)}">${esc(L.profileLink)} →</a>` : ''}</footer>
</main></body></html>`;
}

/* ------------------------------------------------------------------------
 * 3. PDF (A4) — pdfkit with the brand fonts embedded
 * ---------------------------------------------------------------------- */
const FONT = (f) => path.join(config.root, 'node_modules', '@fontsource', f);
const C = { ink: '#0e0d0b', muted: '#6d665c', sand: '#d8ccb7', paper: '#f5f1ea', navy: '#0b1f44', bone: '#ebe4d7', rust: '#b4532a' };

export async function renderCvPdf(d, template = 'atelier') {
  const doc = new PDFDocument({ size: 'A4', bufferPages: true, margins: { top: 56, bottom: 56, left: 56, right: 56 }, info: { Title: `${d.name} — CV`, Author: 'ORBE', Creator: 'ORBE' } });
  doc.registerFont('serif', FONT('fraunces/files/fraunces-latin-300-normal.woff'));
  doc.registerFont('serif-r', FONT('fraunces/files/fraunces-latin-400-normal.woff'));
  doc.registerFont('serif-i', FONT('fraunces/files/fraunces-latin-300-italic.woff'));
  doc.registerFont('sans', FONT('inter-tight/files/inter-tight-latin-400-normal.woff'));
  doc.registerFont('sans-m', FONT('inter-tight/files/inter-tight-latin-500-normal.woff'));
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

  const L = d.labels;
  const W = doc.page.width;
  const left = 56;
  const contentW = W - 112;
  const sideW = template === 'linha' ? 0 : 118;
  const bodyX = left + (sideW ? sideW + 18 : 0);
  const bodyW = contentW - (sideW ? sideW + 18 : 0);

  const ensure = (h) => {
    if (doc.y + h > doc.page.height - 64) doc.addPage();
  };
  const rule = (color = C.sand) => {
    doc.moveTo(left, doc.y).lineTo(W - left, doc.y).lineWidth(0.6).strokeColor(color).stroke();
  };

  // Header
  if (template === 'oficina') {
    doc.rect(0, 0, W, 200).fill(C.ink);
  }
  const headColor = template === 'oficina' ? C.paper : C.ink;
  const headMuted = template === 'oficina' ? '#a8a093' : C.muted;
  doc.y = 56;
  doc.font('sans-m').fontSize(7.5).fillColor(headMuted).text(`${d.trade}${d.years != null ? ` · ${d.years} ${L.years}` : ''}`.toUpperCase(), left, doc.y, { characterSpacing: 1.4 });
  doc.moveDown(0.5);
  doc.font('serif').fontSize(38).fillColor(headColor).text(d.name, { lineGap: -6 });
  doc.moveDown(0.3);
  doc.font('sans').fontSize(9.5).fillColor(headMuted).text([d.headline, d.location].filter(Boolean).join('  ·  '));
  doc.text([d.email, d.phone].filter(Boolean).join('  ·  '));
  if (d.target) {
    doc.moveDown(0.6);
    doc.font('sans-m').fontSize(7.5).fillColor(template === 'oficina' ? C.sand : C.navy)
      .text(`${L.preparedFor} ${d.target.company}${d.target.vacancy ? ` — ${d.target.vacancy}` : ''}`.toUpperCase(), { characterSpacing: 1 });
  }
  doc.y = Math.max(doc.y + 18, template === 'oficina' ? 214 : 0);
  if (template !== 'oficina') rule(C.ink);
  doc.moveDown(1);

  const section = (title, draw, minH = 60) => {
    ensure(minH);
    const y0 = doc.y;
    if (sideW) {
      doc.font('sans-m').fontSize(7).fillColor(C.muted).text(title.toUpperCase(), left, y0 + 2, { width: sideW, characterSpacing: 1.2 });
      doc.y = y0;
    } else {
      doc.font('serif').fontSize(17).fillColor(C.ink).text(title, left, y0);
      doc.moveDown(0.3);
    }
    draw();
    doc.y = Math.max(doc.y, y0 + 14) + 10;
    rule();
    doc.moveDown(0.9);
  };
  const body = (text, opts = {}) => doc.font(opts.font || 'sans').fontSize(opts.size || 9.5).fillColor(opts.color || C.ink).text(text, bodyX, doc.y, { width: bodyW, lineGap: 2, ...opts });

  if (d.summary) section(L.profile, () => body(d.summary, { font: 'serif', size: 13, lineGap: 3 }));
  if (d.skills.length) section(L.skills, () => {
    for (const [k, v] of d.skills) {
      const y = doc.y;
      doc.font('sans').fontSize(8.5).fillColor(C.muted).text(k, bodyX, y, { width: 90 });
      doc.font('sans').fontSize(9.5).fillColor(C.ink).text(v, bodyX + 96, y, { width: bodyW - 96 });
      doc.moveDown(0.35);
    }
  });
  if (d.experiences.length) section(L.experience, () => {
    d.experiences.forEach((e, i) => {
      if (i) ensure(60);
      const y = doc.y;
      doc.font('sans').fontSize(8).fillColor(C.muted).text(range(e, d), bodyX, y, { width: 100 });
      doc.font('serif-r').fontSize(11.5).fillColor(C.ink).text(e.role, bodyX + 106, y, { width: bodyW - 106 });
      doc.font('sans').fontSize(8.5).fillColor(C.muted).text([e.company, e.location].filter(Boolean).join(' · '), bodyX + 106, doc.y, { width: bodyW - 106 });
      if (e.description) doc.font('sans').fontSize(9).fillColor(C.ink).text(e.description, bodyX + 106, doc.y + 2, { width: bodyW - 106, lineGap: 1.5 });
      doc.moveDown(0.7);
    });
  }, 80);
  if (d.certifications.length) section(L.certifications, () => {
    for (const c of d.certifications) {
      doc.font('sans-m').fontSize(9.5).fillColor(C.ink).text(c.name, bodyX, doc.y, { width: bodyW, continued: !!(c.issuer || c.expires) });
      if (c.issuer || c.expires) {
        doc.font('sans').fillColor(c.valid ? C.muted : C.rust)
          .text(`${c.issuer ? `  ·  ${c.issuer}` : ''}${c.expires ? `  —  ${c.valid ? L.valid : L.expired} ${c.expires}` : ''}`);
      }
      doc.moveDown(0.25);
    }
  });
  if (d.languages.length) section(L.languages, () => {
    for (const l of d.languages) {
      doc.font('sans-m').fontSize(9.5).fillColor(C.ink).text(`${l.name}  `, bodyX, doc.y, { continued: true });
      doc.font('sans').fillColor(C.ink).text(l.level, { continued: l.verified });
      if (l.verified) doc.font('sans').fontSize(8).fillColor(C.navy).text(`   ·  ${L.verified}`);
      doc.moveDown(0.25);
    }
  });
  if (d.photos.length) {
    const imgs = [];
    for (const p of d.photos) {
      try {
        // pdfkit reads JPEG/PNG only: convert the WebP thumbnail
        imgs.push({ p, buf: await sharp(await storage.get(p.thumbKey)).jpeg({ quality: 82 }).toBuffer() });
      } catch { /* missing file — skip */ }
    }
    if (imgs.length) section(L.work, () => {
      const gap = 10;
      const w = (bodyW - gap) / 2;
      const h = w * 0.72;
      let x = bodyX;
      let y = doc.y;
      imgs.forEach(({ p, buf }, i) => {
        if (i && i % 2 === 0) { y += h + 26; x = bodyX; }
        if (y + h + 24 > doc.page.height - 64) { doc.addPage(); y = doc.y; }
        doc.save().rect(x, y, w, h).clip();
        doc.image(buf, x, y, { cover: [w, h], align: 'center', valign: 'center' });
        doc.restore();
        doc.font('sans').fontSize(7.5).fillColor(C.muted).text([p.title, p.material, p.size].filter(Boolean).join(' · '), x, y + h + 4, { width: w });
        x += w + gap;
      });
      doc.y = y + h + 24;
    }, 200);
  }
  if (d.availability.length) section(L.availability, () => d.availability.forEach((a) => body(a)));

  // Footer on every page
  const range_ = doc.bufferedPageRange();
  for (let i = range_.start; i < range_.start + range_.count; i++) {
    doc.switchToPage(i);
    const y = doc.page.height - 40;
    doc.font('sans').fontSize(7).fillColor(C.muted).text(`ORBE · ${d.generatedAt.slice(0, 10)}`, left, y, { lineBreak: false });
    if (d.shareUrl) doc.text(`${L.profileLink}: ${d.shareUrl}`, left + 120, y, { width: contentW - 120, align: 'right', link: d.shareUrl, lineBreak: false });
  }
  doc.end();
  return done;
}

import path from 'node:path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { config } from '../config.js';
import { storage } from './storage.js';

export { buildCvData, renderCvHtml } from './cv-html.js';
import { range } from './cv-html.js';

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

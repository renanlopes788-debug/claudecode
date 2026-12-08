// Gerador das apresentações OrbeTech — Curso de Tubista
// node gen.js <curso.json> <pages.json> <aulas.js> <saida> [M4 ...]
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const React = require('react');
const RDS = require('react-dom/server');
const Fa = require('react-icons/fa');
const SKILL = '/root/.claude/skills/synced/c6136de4-2b75-4956-bd00-28d268f5d010_3a5793aa-155c-4123-889d-123fb4e234d3/pptx';
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');

const [, , CURSO, PAGESF, AULASF, OUT, ...ONLY] = process.argv;
const C = JSON.parse(fs.readFileSync(CURSO, 'utf8'));
const PAGES = JSON.parse(fs.readFileSync(PAGESF, 'utf8'));
const AUL = require(path.resolve(AULASF));
const CONT = Object.assign({}, require('./conteudo1.js'), require('./conteudo2.js'), require('./conteudo3.js'));
const MI = JSON.parse(fs.readFileSync(path.join(__dirname, 'modinfo.json'), 'utf8'));
const DIMS = JSON.parse(fs.readFileSync(path.join(__dirname, 'dims.json'), 'utf8'));
const IMG = (n) => path.join(__dirname, 'img', n);

const HEX = { navy: '0B1F44', blue: '3A7FD5', orange: 'E8792B', ice: 'EEF3FA', peach: 'FDF0E6', grey: '5B6575', line: 'D5DCE6', ink: '1E2430', light: 'B9C6DA', card: 'F3F6FA' };
const THEME = { name: 'OrbeTech', headFontFace: 'Arial', bodyFontFace: 'Arial', colors: {
  dk1: HEX.ink, lt1: 'FFFFFF', dk2: HEX.navy, lt2: HEX.ice, accent1: HEX.blue, accent2: HEX.orange, accent3: '2E8B57', accent4: HEX.grey, accent5: HEX.light, accent6: HEX.peach, hlink: HEX.blue, folHlink: '7A5195' } };
const FMT = { E: 'Estúdio', Q: 'Quadro / ecrã', B: 'Bancada', O: 'Obra' };
const MODS = C.modulos; const byId = Object.fromEntries(MODS.map((m) => [m.id, m]));
const code = (m, a) => `TUB-${m}-A${String(a).padStart(2, '0')}`;
const pr = (l) => (l.length > 1 ? `${l[0]}–${l[l.length - 1]}` : String(l[0]));
const lessonPages = (m, a) => PAGES[`${m}-${a}`] || [];
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const W = 13.333, H = 7.5, MX = 0.6, CW = W - 2 * MX;

// ---------- ícones e logótipo ----------
const iconCache = {};
async function icon(name, color = '#FFFFFF') {
  const k = name + color; if (iconCache[k]) return iconCache[k];
  const svg = RDS.renderToStaticMarkup(React.createElement(Fa[name], { color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return (iconCache[k] = 'image/png;base64,' + buf.toString('base64'));
}
async function logo(dark) {
  const txt = dark ? '#FFFFFF' : '#0B1F44';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="160"><circle cx="80" cy="80" r="54" fill="none" stroke="#3A7FD5" stroke-width="20"/><circle cx="124" cy="46" r="17" fill="#E8792B"/><text x="160" y="98" font-family="Inter, Arial" font-weight="800" font-size="70" fill="${txt}">OrbeTech</text><text x="162" y="138" font-family="Inter, Arial" font-weight="500" font-size="24" letter-spacing="5" fill="${txt}" opacity="0.75">ESCOLA DE TUBAGENS</text></svg>`;
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
}

// ---------- imagens ----------
function fit(n, bw, bh) { const [iw, ih] = DIMS[n]; const r = Math.min(bw / iw, bh / ih); return { w: iw * r, h: ih * r }; }
function addImgContain(s, n, x, y, bw, bh, o = {}) { const { w, h } = fit(n, bw, bh); s.addImage({ path: IMG(n), x: x + (bw - w) / 2, y: y + (o.top ? 0 : (bh - h) / 2), w, h, altText: o.alt || n, objectName: o.name || 'Imagem' }); return { w, h }; }
function addImgCover(s, n, x, y, w, h, o = {}) { s.addImage({ path: IMG(n), x, y, w, h, sizing: { type: 'cover', w, h }, altText: o.alt || n, objectName: o.name || 'Fotografia', rounding: o.round }); }

// ---------- apresentação ----------
async function build(kind, mod, lessonIdx) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.author = 'OrbeTech'; pres.company = 'OrbeTech';
  const K = pres.SchemeColor;
  const LOGO_D = await logo(true), LOGO_L = await logo(false);
  const titleBox = { x: MX, y: 0.42, w: 10.4, h: 0.85 };

  pres.defineSlideMaster({ title: 'OT Conteúdo', background: { color: 'FFFFFF' }, margin: [0.4, 0.6, 0.6, 0.6],
    objects: [
      { image: { data: LOGO_L, x: MX, y: 6.98, w: 1.35, h: 0.3, altText: 'OrbeTech' } },
      { text: { text: 'Curso de Tubista', options: { x: 2.05, y: 6.95, w: 4, h: 0.36, fontSize: 10, color: K.accent4, margin: 0, valign: 'middle' } } },
      { placeholder: { options: { name: 'title', type: 'title', ...titleBox, fontSize: 30, bold: true, color: K.text2, valign: 'middle', align: 'left', margin: 0 }, text: 'Título' } },
    ], slideNumber: { x: W - MX - 0.6, y: 6.95, w: 0.6, h: 0.36, fontSize: 10, color: K.accent4, align: 'right' } });
  pres.defineSlideMaster({ title: 'OT Escuro', background: { color: HEX.navy },
    objects: [
      { image: { data: LOGO_D, x: MX, y: 6.98, w: 1.35, h: 0.3, altText: 'OrbeTech' } },
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.5, w: 10.4, h: 0.85, fontSize: 30, bold: true, color: K.background1, valign: 'middle', align: 'left', margin: 0 }, text: 'Título' } },
    ], slideNumber: { x: W - MX - 0.6, y: 6.95, w: 0.6, h: 0.36, fontSize: 10, color: K.accent5, align: 'right' } });
  pres.defineSlideMaster({ title: 'OT Capa', background: { color: HEX.navy },
    objects: [
      { image: { data: LOGO_D, x: MX, y: 0.55, w: 2.25, h: 0.5, altText: 'OrbeTech' } },
      { placeholder: { options: { name: 'kicker', type: 'body', x: MX, y: 1.75, w: 6.2, h: 0.8, fontSize: 14, bold: true, color: K.accent5, margin: 0, charSpacing: 2, valign: 'bottom' }, text: 'Nível' } },
      { placeholder: { options: { name: 'code', type: 'body', x: MX, y: 2.6, w: 6.2, h: 0.75, fontSize: 32, bold: true, color: K.accent2, margin: 0 }, text: 'Código' } },
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 3.4, w: 6.2, h: 1.9, fontSize: 38, bold: true, color: K.background1, valign: 'top', align: 'left', margin: 0 }, text: 'Título' } },
      { placeholder: { options: { name: 'sub', type: 'body', x: MX, y: 5.45, w: 6.2, h: 0.9, fontSize: 15, color: K.accent5, valign: 'top', margin: 0 }, text: 'Subtítulo' } },
    ] });

  let curSection = null;
  const add = (master) => pres.addSlide({ masterName: master, sectionTitle: curSection });
  const section = (t) => { curSection = t; pres.addSection({ title: t }); };
  const codeTag = (s, txt, dark) => s.addText(txt, { x: W - MX - 3.2, y: 0.5, w: 3.2, h: 0.4, fontSize: 12, bold: true, color: dark ? K.accent2 : K.accent1, align: 'right', margin: 0, isTextBox: true, objectName: 'Código da aula' });

  // ----- renderizadores -----
  const R = {};
  R.cover = (o) => {
    const s = add('OT Capa');
    s.addText(o.kicker, { placeholder: 'kicker' }); s.addText(o.code, { placeholder: 'code' });
    s.addText(o.title, { placeholder: 'title', fit: 'shrink' }); s.addText(o.sub, { placeholder: 'sub' });
    addImgCover(s, o.img, 7.35, 0, W - 7.35, H, { name: 'Fotografia de capa' });
    if (o.chips) {
      let x = MX; o.chips.forEach((c, i) => { const w = 0.16 + c.length * 0.105; s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 6.45, w, h: 0.4, rectRadius: 0.2, fill: { color: i === 0 ? K.accent2 : K.text2 }, line: { color: i === 0 ? K.accent2 : K.accent5, width: 0.75 }, objectName: 'Etiqueta' }); s.addText(c, { x, y: 6.45, w, h: 0.4, fontSize: 12, bold: true, color: K.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true }); x += w + 0.15; });
    }
    if (o.notes) s.addNotes(o.notes);
    return s;
  };
  async function iconCircle(s, x, y, d, ic, fill) {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: 'Círculo do ícone' });
    s.addImage({ data: await icon(ic), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5, altText: 'ícone' });
  }
  R.objetivo = async (o) => {
    const s = add('OT Conteúdo'); s.addText('Objetivo da aula', { placeholder: 'title' }); codeTag(s, o.code);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 1.7, w: CW, h: 3.0, rectRadius: 0.15, fill: { color: K.background2 }, line: { color: K.background2 }, objectName: 'Painel do objetivo' });
    await iconCircle(s, MX + 0.5, 2.45, 1.5, 'FaBullseye', K.accent2);
    s.addText([{ text: 'No fim desta aula vai conseguir', options: { fontSize: 16, color: K.accent4, breakLine: true } }, { text: o.obj, options: { fontSize: 28, bold: true, color: K.text2 } }], { x: MX + 2.4, y: 1.9, w: CW - 2.9, h: 2.6, valign: 'middle', margin: 0, isTextBox: true, paraSpaceAfter: 6 });
    const boxes = [['FaBook', 'Manual', o.manual], ['FaVideo', 'Formato', o.fmt], ['FaClock', 'Duração', o.min]];
    for (let i = 0; i < 3; i++) { const x = MX + i * (CW / 3); await iconCircle(s, x, 5.15, 0.7, boxes[i][0], K.accent1); s.addText([{ text: boxes[i][1], options: { fontSize: 12, color: K.accent4, breakLine: true } }, { text: boxes[i][2], options: { fontSize: 17, bold: true, color: K.text2 } }], { x: x + 0.85, y: 5.08, w: CW / 3 - 1.0, h: 0.85, valign: 'middle', margin: 0, isTextBox: true }); }
    s.addNotes(o.notes);
  };
  R.cards = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const n = sp.items.length, cols = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols);
    const gap = 0.3, top = 1.6, avail = 6.65 - top, ch = (avail - gap * (rows - 1)) / rows, cw = (CW - gap * (cols - 1)) / cols;
    sp.items.forEach(([h, t], i) => {
      const x = MX + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, rectRadius: 0.12, fill: { color: K.background2 }, line: { color: K.background2 }, objectName: 'Cartão ' + (i + 1) });
      s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.25, w: 0.46, h: 0.46, fill: { color: K.accent2 }, line: { color: K.accent2 }, objectName: 'Número' });
      s.addText(String(i + 1), { x: x + 0.25, y: y + 0.25, w: 0.46, h: 0.46, fontSize: 14, bold: true, color: K.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
      const runs = [{ text: h, options: { fontSize: rows > 1 && cols > 3 ? 16 : 18, bold: true, color: K.text2, breakLine: !!t } }]; if (t) runs.push({ text: t, options: { fontSize: cols > 3 ? 14 : 15, color: K.text1 } });
      s.addText(runs, { x: x + 0.25, y: y + 0.85, w: cw - 0.5, h: ch - 1.05, valign: 'top', margin: 0, isTextBox: true, paraSpaceAfter: 4, fit: 'shrink' });
    });
    return s;
  };
  R.fig = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const has = sp.pts && sp.pts.length, bw = has ? 7.9 : CW, top = 1.55, bh = 5.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: top, w: bw, h: bh, rectRadius: 0.12, fill: { color: 'FFFFFF' }, line: { color: K.background2, width: 1 }, objectName: 'Moldura da figura' });
    addImgContain(s, sp.img, MX + 0.2, top + 0.2, bw - 0.4, bh - 0.4, { name: 'Figura técnica', alt: sp.title });
    if (has) s.addText(sp.pts.map((p, i) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: i < sp.pts.length - 1 } })), { x: MX + bw + 0.4, y: top, w: CW - bw - 0.4, h: bh, fontSize: 17, color: K.text1, valign: 'middle', margin: 0, paraSpaceAfter: 12, isTextBox: true, fit: 'shrink' });
    return s;
  };
  R.steps = (sp, tag, les) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const n = sp.steps.length, two = n > 5, photo = !two && les && les.img;
    const colW = two ? (CW - 0.4) / 2 : photo ? 7.4 : CW, perCol = two ? Math.ceil(n / 2) : n, rh = Math.min(two ? 1.3 : 1.0, 5.1 / perCol);
    sp.steps.forEach((st, i) => {
      const col = two && i >= perCol ? 1 : 0, r = col ? i - perCol : i, x = MX + col * (colW + 0.4), y = 1.6 + r * rh;
      s.addShape(pres.shapes.OVAL, { x, y: y + (rh - 0.55) / 2, w: 0.55, h: 0.55, fill: { color: K.accent2 }, line: { color: K.accent2 }, objectName: 'Passo ' + (i + 1) });
      s.addText(String(i + 1), { x, y: y + (rh - 0.55) / 2, w: 0.55, h: 0.55, fontSize: 16, bold: true, color: K.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
      s.addText(st, { x: x + 0.8, y, w: colW - 0.8, h: rh, fontSize: 17, color: K.text1, valign: 'middle', margin: 0, isTextBox: true, fit: 'shrink' });
    });
    if (photo) addImgCover(s, les.img, MX + 7.9, 1.6, CW - 7.9, 5.05, { name: 'Fotografia', round: false });
    return s;
  };
  R.formula = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 1.6, w: CW, h: 2.0, rectRadius: 0.15, fill: { color: K.text2 }, line: { color: K.text2 }, objectName: 'Fórmula' });
    s.addText([{ text: sp.f, options: { fontSize: sp.f.length > 60 ? 22 : 30, bold: true, color: K.background1, breakLine: true } }, { text: sp.sub || '', options: { fontSize: 15, color: K.accent5 } }], { x: MX + 0.5, y: 1.7, w: CW - 1, h: 1.8, align: 'center', valign: 'middle', margin: 0, isTextBox: true, paraSpaceAfter: 6 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 3.95, w: CW, h: 2.7, rectRadius: 0.15, fill: { color: K.accent6 }, line: { color: K.accent6 }, objectName: 'Exemplo' });
    s.addText('Exemplo', { x: MX + 0.5, y: 4.15, w: 3, h: 0.4, fontSize: 14, bold: true, color: K.accent2, margin: 0, isTextBox: true });
    s.addText(sp.ex.map((l, i) => ({ text: l, options: { fontSize: 20, bold: i === sp.ex.length - 1, color: i === sp.ex.length - 1 ? K.text2 : K.text1, breakLine: i < sp.ex.length - 1 } })), { x: MX + 0.5, y: 4.6, w: CW - 1, h: 1.9, valign: 'top', margin: 0, paraSpaceAfter: 6, isTextBox: true, fit: 'shrink' });
    return s;
  };
  R.table = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const nr = sp.rows.length, fs = nr > 6 ? 14 : 16, rh = nr > 6 ? 0.52 : 0.6;
    const rows = [sp.head.map((h) => ({ text: h, options: { bold: true, color: K.background1, fill: { color: K.text2 }, fontSize: fs } }))]
      .concat(sp.rows.map((r, ri) => r.map((c, ci) => ({ text: c, options: { fontSize: fs, color: K.text1, bold: ci === 0, fill: { color: ri % 2 ? 'FFFFFF' : HEX.ice } } }))));
    s.addTable(rows, { x: MX, y: 1.6, w: CW, rowH: rh, border: { type: 'solid', pt: 0.75, color: HEX.line }, valign: 'middle', margin: [0.04, 0.12, 0.04, 0.12], objectName: 'Tabela' });
    if (sp.note) s.addText(sp.note, { x: MX, y: 1.6 + rh * (nr + 1) + 0.2, w: CW, h: 0.45, fontSize: 13, italic: true, color: K.accent4, margin: 0, isTextBox: true });
    return s;
  };
  R.compare = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const cw = (CW - 0.4) / 2;
    [sp.a, sp.b].forEach(([h, pts], i) => {
      const x = MX + i * (cw + 0.4), col = i ? K.accent2 : K.accent1;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: cw, h: 5.05, rectRadius: 0.12, fill: { color: i ? K.accent6 : K.background2 }, line: { color: i ? K.accent6 : K.background2 }, objectName: 'Coluna ' + h });
      s.addText(h, { x: x + 0.4, y: 1.8, w: cw - 0.8, h: 0.6, fontSize: 22, bold: true, color: col, margin: 0, isTextBox: true });
      s.addText(pts.map((p, j) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: j < pts.length - 1 } })), { x: x + 0.4, y: 2.55, w: cw - 0.8, h: 3.9, fontSize: 17, color: K.text1, valign: 'top', margin: 0, paraSpaceAfter: 12, isTextBox: true, fit: 'shrink' });
    });
    return s;
  };
  R.stats = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const n = sp.items.length, gap = 0.3, cw = (CW - gap * (n - 1)) / n;
    sp.items.forEach(([v, l], i) => {
      const x = MX + i * (cw + gap);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.0, w: cw, h: 3.6, rectRadius: 0.15, fill: { color: i % 2 ? K.background2 : K.text2 }, line: { color: i % 2 ? K.background2 : K.text2 }, objectName: 'Destaque ' + (i + 1) });
      s.addText(v, { x: x + 0.2, y: 2.4, w: cw - 0.4, h: 1.5, fontSize: v.length > 4 ? 44 : 60, bold: true, color: K.accent2, align: 'center', valign: 'middle', margin: 0, isTextBox: true, fit: 'shrink' });
      s.addText(l, { x: x + 0.25, y: 4.0, w: cw - 0.5, h: 1.3, fontSize: 17, bold: true, color: i % 2 ? K.text2 : K.background1, align: 'center', valign: 'top', margin: 0, isTextBox: true, fit: 'shrink' });
    });
    return s;
  };
  R.alert = async (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title', fit: 'shrink' }); codeTag(s, tag);
    const warn = sp.kind === 'atencao', pw = 7.4;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 1.6, w: pw, h: 5.05, rectRadius: 0.15, fill: { color: warn ? K.accent6 : K.background2 }, line: { color: warn ? K.accent6 : K.background2 }, objectName: warn ? 'Atenção' : 'Dica' });
    await iconCircle(s, MX + 0.45, 1.95, 1.0, warn ? 'FaExclamationTriangle' : 'FaLightbulb', warn ? K.accent2 : K.accent1);
    s.addText(warn ? 'ATENÇÃO' : 'DICA DE OFICINA', { x: MX + 1.7, y: 2.2, w: pw - 2, h: 0.5, fontSize: 16, bold: true, color: warn ? K.accent2 : K.accent1, charSpacing: 2, margin: 0, isTextBox: true });
    s.addText(sp.txt, { x: MX + 0.45, y: 3.2, w: pw - 0.9, h: 3.2, fontSize: 21, color: K.text1, valign: 'top', margin: 0, isTextBox: true, fit: 'shrink' });
    addImgCover(s, sp.img, MX + pw + 0.35, 1.6, CW - pw - 0.35, 5.05, { name: 'Fotografia' });
    return s;
  };
  R.photos = (sp, tag) => {
    const s = add('OT Conteúdo'); s.addText(sp.title, { placeholder: 'title' }); codeTag(s, tag);
    const n = sp.items.length, gap = 0.3, cw = (CW - gap * (n - 1)) / n;
    sp.items.forEach(([img, cap], i) => { const x = MX + i * (cw + gap); addImgCover(s, img, x, 1.6, cw, 4.35, { name: 'Fotografia ' + (i + 1), alt: cap }); s.addText(cap, { x, y: 6.05, w: cw, h: 0.5, fontSize: 15, bold: true, color: K.text2, margin: 0, isTextBox: true }); });
    return s;
  };
  R.resumo = (items, tag, title) => {
    const s = add('OT Escuro'); s.addText(title || 'Em resumo', { placeholder: 'title' }); codeTag(s, tag, true);
    const n = items.length, gap = 0.3;
    if (n <= 3) {
      const cw = (CW - gap * (n - 1)) / n;
      items.forEach((t, i) => { const x = MX + i * (cw + gap);
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.9, w: cw, h: 4.3, rectRadius: 0.15, fill: { color: 'FFFFFF', transparency: 92 }, line: { color: K.accent5, width: 0.75 }, objectName: 'Ideia ' + (i + 1) });
        s.addText(String(i + 1), { x: x + 0.35, y: 2.2, w: 1.2, h: 1.0, fontSize: 54, bold: true, color: K.accent2, margin: 0, isTextBox: true });
        s.addText(t, { x: x + 0.35, y: 3.4, w: cw - 0.7, h: 2.6, fontSize: 24, bold: true, color: K.background1, valign: 'top', margin: 0, isTextBox: true, fit: 'shrink' }); });
    } else {
      const rh = (5.0 - 0.2 * (n - 1)) / n;
      items.forEach((t, i) => { const y = 1.65 + i * (rh + 0.2);
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y, w: CW, h: rh, rectRadius: 0.1, fill: { color: 'FFFFFF', transparency: 92 }, line: { color: K.accent5, width: 0.75 }, objectName: 'Ideia ' + (i + 1) });
        s.addText(String(i + 1), { x: MX + 0.3, y, w: 0.6, h: rh, fontSize: 28, bold: true, color: K.accent2, valign: 'middle', margin: 0, isTextBox: true });
        s.addText(t, { x: MX + 1.0, y, w: CW - 1.3, h: rh, fontSize: 18, color: K.background1, valign: 'middle', margin: 0, isTextBox: true, fit: 'shrink' }); });
    }
    return s;
  };
  R.ligacao = async (o) => {
    const s = add('OT Conteúdo'); s.addText('Agora é consigo', { placeholder: 'title' }); codeTag(s, o.code);
    const items = [['FaBook', 'Leia no manual', o.manual], ['FaPencilAlt', 'Pratique', o.ex], ['FaArrowRight', 'A seguir', o.next]];
    const cw = (CW - 0.6) / 3;
    for (let i = 0; i < 3; i++) { const x = MX + i * (cw + 0.3);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: cw, h: 4.6, rectRadius: 0.15, fill: { color: i === 2 ? K.accent6 : K.background2 }, line: { color: i === 2 ? K.accent6 : K.background2 }, objectName: items[i][1] });
      await iconCircle(s, x + 0.4, 2.1, 1.0, items[i][0], i === 2 ? K.accent2 : K.accent1);
      s.addText(items[i][1], { x: x + 0.4, y: 3.35, w: cw - 0.8, h: 0.5, fontSize: 15, bold: true, color: K.accent4, margin: 0, isTextBox: true });
      s.addText(items[i][2], { x: x + 0.4, y: 3.9, w: cw - 0.8, h: 2.25, fontSize: 19, bold: true, color: K.text2, valign: 'top', margin: 0, isTextBox: true, fit: 'shrink' }); }
    s.addNotes('Fecho: indicar as páginas do manual e os exercícios. Cartão final OrbeTech.');
  };

  // ----- aula -----
  async function lesson(m, i) {
    const a = m.aulas[i], L = CONT[m.id][i], [fmt, mostra] = AUL[m.id][i], c = code(m.id, i + 1), pg = lessonPages(m.id, i + 1);
    section(`A${String(i + 1).padStart(2, '0')} · ${a[0]}`);
    R.cover({ kicker: `NÍVEL ${m.nivel} · ${m.id} · ${m.titulo.toUpperCase()}`, code: c, title: a[0], sub: `${a[1]} min · ${FMT[fmt]} · Manual p. ${pr(pg)}`, img: L.img,
      notes: `ABERTURA — ${c} · ${a[0]}\nFormato de gravação: ${FMT[fmt]}. Duração prevista: ${a[1]} min.\nO que se mostra: ${mostra}\nEstrutura: abertura (10–15 s) · objetivo (20–30 s) · explicação · demonstração · resumo · ligação ao manual.` });
    await R.objetivo({ code: c, obj: L.obj, manual: `p. ${pr(pg)}`, fmt: FMT[fmt], min: `${a[1]} min`, notes: `Diga o objetivo numa frase: «No fim desta aula vai conseguir ${L.obj.charAt(0).toLowerCase() + L.obj.slice(1)}» Ligue-o ao módulo ${m.id}.` });
    for (const sp of L.slides) {
      const s = await R[sp.t](sp, c, L);
      const pts = sp.pts || sp.steps || (sp.items && sp.items.map((x) => (Array.isArray(x) ? x.filter(Boolean).join(': ') : x))) || (sp.ex) || (sp.rows && sp.rows.map((r) => r.join(' · '))) || (sp.a && [...sp.a[1], ...sp.b[1]]) || [sp.txt];
      s.addNotes(`${sp.title}\n` + pts.filter(Boolean).map((p) => '• ' + p).join('\n') + (sp.f ? `\nFórmula: ${sp.f}` : '') + `\n\nUse os mesmos números do manual (p. ${pr(pg)}). Mostre o erro mais comum.`);
    }
    R.resumo(L.resumo, c).addNotes('Resumo em 30–45 s: leia as três ideias e repita a mais importante.');
    const nextM = i + 1 < m.aulas.length ? `${code(m.id, i + 2)}\n${m.aulas[i + 1][0]}` : (MODS[MODS.indexOf(m) + 1] ? `${MODS[MODS.indexOf(m) + 1].id} — ${MODS[MODS.indexOf(m) + 1].titulo}` : 'Avaliação final e certificado');
    const fecho = MI[m.id] ? `Exercícios do fim do módulo (p. ${MI[m.id].fecho}) e quiz ${'TUB-' + m.id + '-Q'}` : `Prática 5 e grelha de avaliação (Anexo D)`;
    await R.ligacao({ code: c, manual: `Manual do Tubista\np. ${pr(pg)}`, ex: fecho, next: nextM });
  }

  // ----- montagem -----
  const m = mod;
  const ps = m.aulas.map((_, i) => lessonPages(m.id, i + 1)).flat();
  const totalMin = m.aulas.reduce((s, a) => s + a[1], 0);
  if (kind === 'modulo') {
    section('Abertura do módulo');
    R.cover({ kicker: `NÍVEL ${m.nivel} · ${C.niveis[m.nivel - 1].nome.toUpperCase()}`, code: `Módulo ${m.id}`, title: m.titulo, sub: `Curso de Tubista OrbeTech · Manual p. ${Math.min(...ps)}–${Math.max(...ps)}`, img: m.img,
      chips: [`${m.aulas.length} vídeo-aulas`, `${totalMin} min`, m.oficina_h ? `${m.oficina_h} h de oficina` : 'sem oficina'],
      notes: `Abertura do módulo ${m.id}. Apresente o objetivo geral, o número de aulas e a ligação à oficina.` });
    // objetivos
    { const s = add('OT Conteúdo'); s.addText('Neste módulo vai aprender a', { placeholder: 'title' }); codeTag(s, `TUB-${m.id}`);
      for (let i = 0; i < m.objetivos.length; i++) { const y = 1.75 + i * 1.55;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y, w: CW, h: 1.3, rectRadius: 0.12, fill: { color: K.background2 }, line: { color: K.background2 }, objectName: 'Objetivo ' + (i + 1) });
        await iconCircle(s, MX + 0.3, y + 0.25, 0.8, ['FaBullseye', 'FaRulerCombined', 'FaCheckCircle'][i % 3], K.accent2);
        s.addText(m.objetivos[i], { x: MX + 1.4, y, w: CW - 1.8, h: 1.3, fontSize: 21, bold: true, color: K.text2, valign: 'middle', margin: 0, isTextBox: true }); }
      s.addNotes('Objetivos do módulo:\n' + m.objetivos.map((o) => '• ' + o).join('\n')); }
    // plano
    { const s = add('OT Conteúdo'); s.addText('As vídeo-aulas do módulo', { placeholder: 'title' }); codeTag(s, `TUB-${m.id}`);
      const n = m.aulas.length, fs = n > 8 ? 13 : 15, rh = Math.min(0.5, 4.8 / (n + 1));
      const rows = [['Código', 'Aula', 'Min', 'Formato', 'Manual'].map((h) => ({ text: h, options: { bold: true, color: K.background1, fill: { color: K.text2 }, fontSize: fs } }))]
        .concat(m.aulas.map((a, i) => [code(m.id, i + 1), a[0], String(a[1]), FMT[AUL[m.id][i][0]], `p. ${pr(lessonPages(m.id, i + 1))}`].map((c, ci) => ({ text: c, options: { fontSize: fs, bold: ci === 0, color: ci === 0 ? K.accent1 : K.text1, fill: { color: i % 2 ? 'FFFFFF' : HEX.ice }, align: ci === 2 ? 'center' : 'left' } }))))
        .concat([[{ text: 'Total', options: { bold: true, fontSize: fs, fill: { color: HEX.peach } } }, { text: `${n} aulas`, options: { bold: true, fontSize: fs, fill: { color: HEX.peach } } }, { text: String(totalMin), options: { bold: true, fontSize: fs, align: 'center', fill: { color: HEX.peach } } }, { text: '', options: { fill: { color: HEX.peach } } }, { text: '', options: { fill: { color: HEX.peach } } }]]);
      s.addTable(rows, { x: MX, y: 1.55, w: CW, colW: [1.9, 5.6, 0.9, 2.0, 1.73], rowH: rh, border: { type: 'solid', pt: 0.75, color: HEX.line }, valign: 'middle', margin: [0.03, 0.12, 0.03, 0.12], objectName: 'Plano do módulo' });
      s.addNotes('Percorra a lista de aulas. Cada código aparece no rodapé do manual.'); }
    if (m.oficina_h) { const s = add('OT Conteúdo'); s.addText('Na oficina', { placeholder: 'title' }); codeTag(s, `TUB-${m.id}`);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: 1.7, w: 4.0, h: 4.9, rectRadius: 0.15, fill: { color: K.text2 }, line: { color: K.text2 }, objectName: 'Horas de oficina' });
      s.addText([{ text: `${m.oficina_h} h`, options: { fontSize: 72, bold: true, color: K.accent2, breakLine: true } }, { text: 'de prática presencial na oficina OrbeTech', options: { fontSize: 18, color: K.background1 } }], { x: MX + 0.4, y: 1.9, w: 3.2, h: 4.5, valign: 'middle', margin: 0, isTextBox: true });
      s.addText([{ text: 'Atividades', options: { fontSize: 15, bold: true, color: K.accent2, breakLine: true } }, ...m.oficina.map((o, i) => ({ text: o, options: { fontSize: 20, bold: true, color: K.text2, bullet: { indent: 18 }, breakLine: true } })),
        { text: 'Antes de ir para a oficina', options: { fontSize: 15, bold: true, color: K.accent2, breakLine: true } }, { text: `Ver as aulas ${code(m.id, 1)} a ${code(m.id, m.aulas.length)} e aprovar o quiz TUB-${m.id}-Q (≥ 70 %).`, options: { fontSize: 18, color: K.text1 } }],
        { x: MX + 4.5, y: 1.8, w: CW - 4.5, h: 4.7, valign: 'top', margin: 0, paraSpaceAfter: 10, isTextBox: true, fit: 'shrink' });
      s.addNotes('Ligação à oficina: ' + m.oficina.join('; ')); }
    for (let i = 0; i < m.aulas.length; i++) await lesson(m, i);
    // fecho do módulo
    section('Fecho do módulo');
    const info = MI[m.id];
    if (info) {
      R.resumo(info.resumo, `TUB-${m.id}`, `${m.id} em 30 segundos`).addNotes('Resumo do módulo, igual ao do manual (p. ' + info.fecho + ').');
      const s = add('OT Conteúdo'); s.addText('Verifique o que aprendeu', { placeholder: 'title' }); codeTag(s, `TUB-${m.id}`);
      const qs = info.quiz.slice(0, 6), cols = qs.length > 4 ? 3 : 2, rows = Math.ceil(qs.length / cols), gap = 0.3, cw = (CW - gap * (cols - 1)) / cols, ch = (4.95 - gap * (rows - 1)) / rows;
      qs.forEach(([lab, st, q], i) => { const x = MX + (i % cols) * (cw + gap), y = 1.6 + Math.floor(i / cols) * (ch + gap);
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, rectRadius: 0.12, fill: { color: K.background2 }, line: { color: K.background2 }, objectName: 'Pergunta ' + lab });
        s.addText([{ text: `${lab}  `, options: { bold: true, color: K.accent1, fontSize: 14 } }, { text: st, options: { color: K.accent2, fontSize: 14, breakLine: true } }, { text: q, options: { fontSize: 16, color: K.text1 } }], { x: x + 0.3, y: y + 0.2, w: cw - 0.6, h: ch - 0.4, valign: 'top', margin: 0, paraSpaceAfter: 4, isTextBox: true, fit: 'shrink' }); });
      s.addNotes('Perguntas do fecho do módulo no manual (p. ' + info.fecho + '). Soluções no Anexo A. Deixe tempo para pensar antes de corrigir.');
    }
    const nx = MODS[MODS.indexOf(m) + 1];
    R.cover({ kicker: 'A SEGUIR', code: nx ? `Módulo ${nx.id}` : 'Fim do curso', title: nx ? nx.titulo : 'Avaliação final e certificado OrbeTech', sub: `Faça o quiz TUB-${m.id}-Q na plataforma OrbeTech${m.oficina_h ? ' e prepare a sessão de oficina' : ''}.`, img: nx ? nx.img : 'contracapa.jpg', notes: 'Fecho do módulo.' });
  } else {
    await lesson(m, lessonIdx);
  }
  return pres;
}

(async () => {
  const mods = ONLY.length ? MODS.filter((m) => ONLY.includes(m.id)) : MODS;
  for (const m of mods) {
    if (!CONT[m.id] || CONT[m.id].length !== m.aulas.length) throw new Error('conteúdo incompleto ' + m.id);
    const dir = path.join(OUT, `M${m.id.slice(1).padStart(2, '0')}-${slug(m.titulo)}`); fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, `TUB-${m.id}-Modulo-completo.pptx`);
    await (await build('modulo', m)).writeFile({ fileName: f }); await applyTheme(f, THEME);
    for (let i = 0; i < m.aulas.length; i++) {
      const g = path.join(dir, `${code(m.id, i + 1)}-${slug(m.aulas[i][0])}.pptx`);
      await (await build('aula', m, i)).writeFile({ fileName: g }); await applyTheme(g, THEME);
    }
    console.log(m.id, 'ok', m.aulas.length + 1, 'ficheiros');
  }
})().catch((e) => { console.error(e); process.exit(1); });

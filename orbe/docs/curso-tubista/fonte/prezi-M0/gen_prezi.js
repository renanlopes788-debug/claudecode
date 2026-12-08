// Gerador das apresentações estilo Prezi — OrbeTech · Módulo 0
// NODE_PATH=../slides/node_modules node gen_prezi.js <saida>
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const React = require('react');
const RDS = require('react-dom/server');
const Fa = require('react-icons/fa');
const SKILL = '/root/.claude/skills/synced/c6136de4-2b75-4956-bd00-28d268f5d010_3a5793aa-155c-4123-889d-123fb4e234d3/pptx';
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');

const OUT = process.argv[2] || 'out';
const D1 = path.join(__dirname, 'img'), D2 = path.join(__dirname, '..', 'slides', 'img');
const DIMS = Object.assign({}, JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'slides', 'dims.json'))), JSON.parse(fs.readFileSync(path.join(__dirname, 'dims.json'))));
const IMG = (n) => (fs.existsSync(path.join(D1, n)) ? path.join(D1, n) : path.join(D2, n));
const LESSONS = require('./licoes.js');

const W = 13.333, H = 7.5;
const C = { navy: '0B1F44', deep: '071530', blue: '3A7FD5', orange: 'E8792B', ice: 'EEF3FA', light: 'B9C6DA', card: '12305F', white: 'FFFFFF' };
const THEME = { name: 'OrbeTech Prezi', headFontFace: 'Arial', bodyFontFace: 'Arial', colors: {
  dk1: '1E2430', lt1: 'FFFFFF', dk2: C.navy, lt2: C.ice, accent1: C.blue, accent2: C.orange, accent3: '2E8B57', accent4: '5B6575', accent5: C.light, accent6: 'FDF0E6', hlink: C.blue, folHlink: '7A5195' } };
const F = 'Arial';

// ---------- recursos gráficos ----------
const png = async (svg) => 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
const OV = {};
async function overlays() {
  const g = (id, x2, y2, stops) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="#071530" stop-opacity="${a}"/>`).join('')}</linearGradient></defs><rect width="1600" height="900" fill="url(#${id})"/></svg>`;
  OV.left = await png(g('a', 1, 0, [[0, 0.94], [0.45, 0.78], [0.75, 0.25], [1, 0.05]]));
  OV.bottom = await png(g('b', 0, 1, [[0, 0.15], [0.45, 0.35], [1, 0.95]]));
  OV.full = await png(g('c', 0, 1, [[0, 0.62], [1, 0.8]]));
}
async function logo() {
  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="160"><circle cx="80" cy="80" r="54" fill="none" stroke="#3A7FD5" stroke-width="20"/><circle cx="124" cy="46" r="17" fill="#E8792B"/><text x="160" y="98" font-family="Inter, Arial" font-weight="800" font-size="70" fill="#FFFFFF">OrbeTech</text><text x="162" y="138" font-family="Inter, Arial" font-weight="500" font-size="24" letter-spacing="5" fill="#FFFFFF" opacity="0.75">ESCOLA DE TUBAGENS</text></svg>`);
}
const ICN = {};
async function icon(name, color = '#FFFFFF') {
  const k = name + color; if (ICN[k]) return ICN[k];
  return (ICN[k] = await png(RDS.renderToStaticMarkup(React.createElement(Fa[name], { color, size: 256 }))));
}

// ---------- gerador ----------
async function build(L) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: F, bodyFontFace: F };
  pres.author = 'OrbeTech'; pres.company = 'OrbeTech'; pres.title = `${L.code} · ${L.title}`;
  const LOGO = await logo();
  const S = pres.shapes;

  const photo = (s, n, x, y, w, h, o = {}) => s.addImage({ path: IMG(n), x, y, w, h, sizing: { type: 'cover', w, h }, rounding: !!o.round, altText: o.alt || 'Fotografia', objectName: o.name || 'Fotografia' });
  const ov = (s, k) => s.addImage({ data: OV[k], x: 0, y: 0, w: W, h: H, objectName: 'Sombra gradiente' });
  const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: F, color: C.white, margin: 0, valign: 'top', fit: 'none' }, o));
  const ring = (s, cx, cy, d, color, width, tr = 0, name = 'Anel') => s.addShape(S.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { type: 'none' }, line: { color, width, transparency: tr }, objectName: name });
  const dot = (s, cx, cy, d, color, tr = 0, name = 'Ponto') => s.addShape(S.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color, transparency: tr }, line: { type: 'none' }, objectName: name });
  const foot = (s, i, dark = true) => {
    T(s, `${L.code}  ·  ${i}/${L.slides.length}`, { x: 0.55, y: 7.0, w: 4, h: 0.3, fontSize: 10, color: C.light, charSpacing: 2, objectName: 'Rodapé' });
    s.addImage({ data: LOGO, x: 11.25, y: 6.93, w: 1.6, h: 0.356, objectName: 'Logótipo OrbeTech' });
  };
  const title = (s, t, k) => {
    if (k) T(s, k.toUpperCase(), { x: 0.8, y: 0.5, w: 10, h: 0.35, fontSize: 13, bold: true, color: C.orange, charSpacing: 4, objectName: 'Sobretítulo' });
    T(s, t, { x: 0.8, y: k ? 0.85 : 0.6, w: 11.7, h: 0.8, fontSize: 32, bold: true, objectName: 'Título' });
  };
  const bg = (s) => { s.background = { color: C.navy }; };

  const R = {};
  R.hero = (s, o) => {
    photo(s, o.img, 0, 0, W, H, { name: 'Fotografia de fundo' }); ov(s, 'left');
    ring(s, 10.6, 1.2, 4.6, C.blue, 2, 55, 'Órbita decorativa'); dot(s, 12.2, -0.42 + 1.2, 0.32, C.orange, 0, 'Ponto laranja');
    s.addShape(S.ROUNDED_RECTANGLE, { x: 0.8, y: 1.45, w: 2.35, h: 0.46, rectRadius: 0.23, fill: { color: C.orange }, line: { type: 'none' }, objectName: 'Código da aula' });
    T(s, o.code || L.code, { x: 0.8, y: 1.45, w: 2.35, h: 0.46, fontSize: 15, bold: true, align: 'center', valign: 'middle', charSpacing: 2 });
    T(s, o.kicker.toUpperCase(), { x: 0.8, y: 2.2, w: 7.5, h: 0.4, fontSize: 14, bold: true, color: C.light, charSpacing: 4, objectName: 'Sobretítulo' });
    T(s, o.title, { x: 0.8, y: 2.7, w: 7.6, h: 2.6, fontSize: 54, bold: true, objectName: 'Título' });
    if (o.sub) T(s, o.sub, { x: 0.8, y: 5.35, w: 7.2, h: 0.9, fontSize: 18, color: C.ice, objectName: 'Subtítulo' });
  };
  R.statement = (s, o) => {
    bg(s);
    const cx = 9.85, cy = 3.55, d = 4.5;
    ring(s, cx, cy, d + 1.1, C.blue, 1.5, 60, 'Órbita'); ring(s, cx, cy, d + 2.4, C.blue, 1, 80, 'Órbita exterior');
    photo(s, o.img, cx - d / 2, cy - d / 2, d, d, { round: true, name: 'Fotografia circular' });
    dot(s, cx + (d + 1.1) / 2 * 0.707, cy - (d + 1.1) / 2 * 0.707, 0.34, C.orange);
    T(s, o.text.map((r, i) => ({ text: r, options: { color: i % 2 ? C.orange : C.white, breakLine: true } })), { x: 0.8, y: 1.3, w: 6.6, h: 4.6, fontSize: o.size || 40, bold: true, valign: 'middle', lineSpacingMultiple: 1.05, objectName: 'Frase' });
  };
  R.map = (s, o) => {
    bg(s);
    const tp = L.topics, n = tp.length, cx = W / 2, cy = 3.72, rx = 4.45, ry = 2.35;
    s.addShape(S.OVAL, { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill: { type: 'none' }, line: { color: C.blue, width: 1.5, transparency: 50, dashType: 'dash' }, objectName: 'Órbita do mapa' });
    const dc = 2.35;
    photo(s, L.mapImg, cx - dc / 2, cy - dc / 2, dc, dc, { round: true, name: 'Centro do mapa' });
    dot(s, cx, cy, dc, C.deep, 35, 'Véu do centro');
    ring(s, cx, cy, dc + 0.18, C.white, 2, 30);
    T(s, L.short, { x: cx - 1.15, y: cy - 0.55, w: 2.3, h: 1.1, fontSize: 17, bold: true, align: 'center', valign: 'middle', objectName: 'Tema da aula' });
    const a0 = n === 4 ? -135 : -90, d = 1.5;
    tp.forEach((t, i) => {
      const a = (a0 + (360 / n) * i) * Math.PI / 180, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      const act = o.active === i, done = o.active != null && i < o.active, dim = o.active != null && !act;
      photo(s, t[1], x - d / 2, y - d / 2, d, d, { round: true, name: 'Tópico ' + (i + 1) });
      if (dim) dot(s, x, y, d, C.navy, 40, 'Véu');
      ring(s, x, y, d + 0.24, act ? C.orange : C.blue, act ? 5 : 1.5, act ? 0 : 30, act ? 'Anel ativo' : 'Anel');
      dot(s, x - d / 2 + 0.12, y - d / 2 + 0.12, 0.42, act ? C.orange : done ? C.blue : C.card, 0, 'Número');
      T(s, done ? '✓' : String(i + 1), { x: x - d / 2 - 0.09, y: y - d / 2 - 0.09, w: 0.42, h: 0.42, fontSize: 13, bold: true, align: 'center', valign: 'middle' });
      const top = Math.sin(a) < -0.9;
      T(s, t[0], { x: top ? x + d / 2 + 0.25 : x - 1.4, y: top ? y - 0.2 : y + d / 2 + 0.15, w: 2.8, h: 0.4, align: top ? 'left' : 'center', fontSize: act ? 16 : 14, bold: true, color: act ? C.orange : dim ? C.light : C.white, objectName: 'Rótulo do tópico' });
    });
    T(s, o.active == null ? 'MAPA DA AULA' : `TÓPICO ${o.active + 1} DE ${n}`, { x: 0.6, y: 0.45, w: 4, h: 0.35, fontSize: 12, bold: true, color: C.orange, charSpacing: 4 });
  };
  R.bignum = (s, o) => {
    photo(s, o.img, 0, 0, W, H, { name: 'Fotografia de fundo' }); ov(s, 'left');
    if (o.k) T(s, o.k.toUpperCase(), { x: 0.8, y: 1.3, w: 7, h: 0.4, fontSize: 14, bold: true, color: C.light, charSpacing: 4 });
    T(s, o.n, { x: 0.7, y: 1.75, w: 8.5, h: 2.1, fontSize: o.nsize || 120, bold: true, color: C.orange, objectName: 'Número' });
    T(s, o.label, { x: 0.8, y: 4.0, w: 7, h: 1.1, fontSize: 32, bold: true, objectName: 'Legenda' });
    if (o.sub) T(s, o.sub, { x: 0.8, y: 5.15, w: 6.6, h: 1.2, fontSize: 17, color: C.ice });
  };
  R.split = (s, o) => {
    bg(s);
    const right = o.side !== 'left', px = right ? W / 2 : 0, tx = right ? 0.8 : W / 2 + 0.6;
    photo(s, o.img, px, 0, W / 2, H, { name: 'Fotografia' });
    dot(s, right ? W / 2 : W / 2, H / 2, 0.36, C.orange, 0, 'Ponto de ligação');
    if (o.k) T(s, o.k.toUpperCase(), { x: tx, y: 1.2, w: 5.6, h: 0.4, fontSize: 13, bold: true, color: C.orange, charSpacing: 4 });
    T(s, o.title, { x: tx, y: 1.7, w: 5.6, h: 2.6, fontSize: o.tsize || 34, bold: true, valign: 'top', objectName: 'Título' });
    (o.lines || []).forEach((l, i) => {
      s.addShape(S.RECTANGLE, { x: tx, y: 4.45 + i * 0.62 + 0.1, w: 0.08, h: 0.32, fill: { color: C.orange }, line: { type: 'none' } });
      T(s, l, { x: tx + 0.25, y: 4.45 + i * 0.62, w: 5.4, h: 0.55, fontSize: 17, color: C.ice });
    });
  };
  R.circles = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const n = o.items.length, gap = 0.35, d = Math.min(2.6, (W - 1.6 - gap * (n - 1)) / n), tw = (W - 1.6 - gap * (n - 1)) / n, cy = 3.45;
    o.items.forEach((it, i) => {
      const x = 0.8 + i * (tw + gap), cx = x + tw / 2;
      ring(s, cx, cy, d + 0.26, i === (o.hi ?? -1) ? C.orange : C.blue, 2, 20);
      photo(s, it[0], cx - d / 2, cy - d / 2, d, d, { round: true, name: it[1] });
      T(s, it[1], { x, y: cy + d / 2 + 0.3, w: tw, h: 0.45, fontSize: n > 4 ? 16 : 19, bold: true, align: 'center' });
      if (it[2]) T(s, it[2], { x, y: cy + d / 2 + 0.78, w: tw, h: 0.9, fontSize: n > 4 ? 12 : 14, align: 'center', color: C.light });
    });
  };
  R.stats = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const n = o.items.length, tw = (W - 1.6) / n, d = 2.3, cy = 3.6;
    o.items.forEach((it, i) => {
      const cx = 0.8 + tw * i + tw / 2;
      dot(s, cx, cy, d, i === 0 ? C.orange : C.card, 0, 'Círculo');
      ring(s, cx, cy, d + 0.3, C.blue, 1.5, 40);
      T(s, it[0], { x: cx - d / 2, y: cy - 0.55, w: d, h: 1.1, fontSize: it[0].length > 3 ? 46 : 60, bold: true, align: 'center', valign: 'middle' });
      T(s, it[1], { x: cx - tw / 2, y: cy + d / 2 + 0.35, w: tw, h: 0.45, fontSize: 19, bold: true, align: 'center' });
      if (it[2]) T(s, it[2], { x: cx - tw / 2 + 0.1, y: cy + d / 2 + 0.8, w: tw - 0.2, h: 0.7, fontSize: 13, align: 'center', color: C.light });
    });
  };
  R.path = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const n = o.steps.length, tw = (W - 1.6) / n, y = 3.4, d = n > 5 ? 1.15 : 1.35;
    s.addShape(S.LINE, { x: 0.8 + tw / 2, y, w: tw * (n - 1), h: 0, line: { color: C.blue, width: 3, dashType: 'dash' }, objectName: 'Percurso' });
    o.steps.forEach((st, i) => {
      const cx = 0.8 + tw * i + tw / 2, last = i === n - 1;
      if (st[2]) { photo(s, st[2], cx - d / 2, y - d / 2, d, d, { round: true }); dot(s, cx + d / 2 - 0.2, y - d / 2 + 0.2, 0.5, last ? C.orange : C.blue); T(s, String(i + 1), { x: cx + d / 2 - 0.45, y: y - d / 2 - 0.05, w: 0.5, h: 0.5, fontSize: 16, bold: true, align: 'center', valign: 'middle' }); }
      else { dot(s, cx, y, d, last ? C.orange : C.blue); T(s, String(i + 1), { x: cx - d / 2, y: y - d / 2, w: d, h: d, fontSize: 34, bold: true, align: 'center', valign: 'middle' }); }
      ring(s, cx, y, d + 0.25, last ? C.orange : C.blue, 1.5, 30);
      T(s, st[0], { x: cx - tw / 2 + 0.05, y: y + d / 2 + 0.35, w: tw - 0.1, h: 0.5, fontSize: n > 5 ? 16 : 19, bold: true, align: 'center' });
      if (st[1]) T(s, st[1], { x: cx - tw / 2 + 0.1, y: y + d / 2 + 0.85, w: tw - 0.2, h: 1.0, fontSize: n > 5 ? 12 : 14, align: 'center', color: C.light });
    });
  };
  R.vs = (s, o) => {
    [o.a, o.b].forEach((h, i) => {
      const x = i * W / 2;
      photo(s, h.img, x, 0, W / 2, H, { name: h.title });
      s.addImage({ data: OV.bottom, x, y: 0, w: W / 2, h: H, sizing: { type: 'cover', w: W / 2, h: H }, objectName: 'Sombra' });
      T(s, h.k ? h.k.toUpperCase() : '', { x: x + 0.7, y: 3.6, w: 5.3, h: 0.4, fontSize: 13, bold: true, color: C.orange, charSpacing: 4 });
      T(s, h.title, { x: x + 0.7, y: 4.0, w: 5.4, h: 0.9, fontSize: 40, bold: true });
      h.lines.forEach((l, j) => T(s, '—  ' + l, { x: x + 0.7, y: 5.0 + j * 0.45, w: 5.4, h: 0.42, fontSize: 16, color: C.ice }));
    });
    s.addShape(S.RECTANGLE, { x: W / 2 - 0.02, y: 0, w: 0.04, h: H, fill: { color: C.white }, line: { type: 'none' } });
    dot(s, W / 2, 1.3, 1.1, C.orange, 0, 'Versus'); T(s, o.mid || 'vs', { x: W / 2 - 0.55, y: 0.75, w: 1.1, h: 1.1, fontSize: 22, bold: true, align: 'center', valign: 'middle' });
    if (o.title) { T(s, o.title.toUpperCase(), { x: 0.7, y: 0.5, w: 5, h: 0.4, fontSize: 13, bold: true, charSpacing: 4 }); }
  };
  R.fig = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const bx = 0.8, by = 1.85, bw = W - 1.6, bh = 4.75;
    s.addShape(S.ROUNDED_RECTANGLE, { x: bx, y: by, w: bw, h: bh, rectRadius: 0.2, fill: { color: C.white }, line: { type: 'none' }, objectName: 'Cartão' });
    const [iw, ih] = DIMS[o.img]; const r = Math.min((bw - 0.6) / iw, (bh - 0.5) / ih), w = iw * r, h = ih * r;
    s.addImage({ path: IMG(o.img), x: bx + (bw - w) / 2, y: by + (bh - h) / 2, w, h, altText: o.title, objectName: 'Figura' });
    if (o.cap) T(s, o.cap, { x: 0.8, y: 6.62, w: 10, h: 0.3, fontSize: 12, color: C.light, italic: true });
  };
  R.orbit = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const cx = W / 2, cy = 4.15, rx = 4.3, ry = 2.0, n = o.items.length;
    s.addShape(S.OVAL, { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill: { type: 'none' }, line: { color: C.blue, width: 1.5, transparency: 45, dashType: 'dash' } });
    photo(s, o.img, cx - 1.1, cy - 1.1, 2.2, 2.2, { round: true }); dot(s, cx, cy, 2.2, C.orange, 25); ring(s, cx, cy, 2.45, C.orange, 3);
    T(s, o.center, { x: cx - 1.1, y: cy - 0.4, w: 2.2, h: 0.8, fontSize: 22, bold: true, align: 'center', valign: 'middle' });
    o.items.forEach((it, i) => {
      const a = (-90 + 360 / n * i) * Math.PI / 180, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), d = 1.05;
      dot(s, x, y, d, C.blue); ring(s, x, y, d + 0.2, C.blue, 1.5, 40);
      s.addImage({ data: it[2], x: x - 0.25, y: y - 0.25, w: 0.5, h: 0.5 });
      const lx = Math.cos(a) < -0.2 ? x - d / 2 - 2.75 : Math.cos(a) > 0.2 ? x + d / 2 + 0.15 : x + d / 2 + 0.15;
      T(s, [{ text: it[0], options: { bold: true, fontSize: 17, color: C.white, breakLine: true } }, { text: it[1], options: { fontSize: 12.5, color: C.light } }], { x: lx, y: y - 0.45, w: 2.6, h: 0.95, align: Math.cos(a) < -0.2 ? 'right' : 'left', valign: 'middle' });
    });
  };
  R.icons = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const cols = 3, tw = (W - 1.6) / cols;
    o.items.forEach((it, i) => {
      const x = 0.8 + (i % cols) * tw, y = 2.05 + Math.floor(i / cols) * 2.35;
      dot(s, x + 0.65, y + 0.65, 1.3, i === 0 ? C.orange : C.blue); ring(s, x + 0.65, y + 0.65, 1.55, C.blue, 1.5, 40);
      s.addImage({ data: it[2], x: x + 0.35, y: y + 0.35, w: 0.6, h: 0.6 });
      T(s, it[0], { x: x + 1.6, y: y + 0.15, w: tw - 1.65, h: 0.5, fontSize: 18, bold: true });
      T(s, it[1], { x: x + 1.6, y: y + 0.68, w: tw - 1.65, h: 0.9, fontSize: 14, color: C.light });
    });
  };
  R.stairs = (s, o) => {
    photo(s, o.img, 0, 0, W, H); ov(s, 'full'); title(s, o.title, o.k);
    const n = o.steps.length, bw = 2.2, gap = 0.18, base = 6.6;
    o.steps.forEach((st, i) => {
      const x = 0.8 + i * (bw + gap), h = 1.1 + i * 0.75, last = i === n - 1;
      s.addShape(S.RECTANGLE, { x, y: base - h, w: bw, h, fill: { color: last ? C.orange : C.blue, transparency: last ? 0 : 35 - i * 7 }, line: { type: 'none' }, objectName: 'Degrau ' + (i + 1) });
      T(s, String(i + 1), { x: x + 0.18, y: base - h + 0.12, w: 0.8, h: 0.6, fontSize: 30, bold: true });
      T(s, [{ text: st[0], options: { bold: true, fontSize: 18, breakLine: true } }, { text: st[1], options: { fontSize: 13, color: C.ice } }], { x: x + 0.18, y: base - h - 1.05, w: bw - 0.1, h: 0.95, valign: 'bottom' });
    });
  };
  R.word = (s, o) => {
    bg(s);
    photo(s, o.img, 0, 0, W * 0.45, H, { name: 'Fotografia' });
    dot(s, W * 0.45, H / 2, 0.36, C.orange);
    const x = W * 0.45 + 0.8, w = W * 0.55 - 1.4;
    T(s, 'EM PORTUGAL', { x, y: 1.25, w, h: 0.35, fontSize: 13, bold: true, color: C.orange, charSpacing: 4 });
    T(s, o.pt, { x, y: 1.65, w, h: 1.4, fontSize: o.pt.length > 12 ? 48 : 64, bold: true, objectName: 'Termo em Portugal' });
    [['NO BRASIL', o.br], ['EM INGLÊS', o.en]].forEach((r, i) => {
      const y = 3.35 + i * 0.95;
      s.addShape(S.ROUNDED_RECTANGLE, { x, y, w, h: 0.78, rectRadius: 0.39, fill: { color: C.card }, line: { color: C.blue, width: 1 } });
      T(s, r[0], { x: x + 0.35, y, w: 1.9, h: 0.78, fontSize: 12, bold: true, color: C.light, charSpacing: 3, valign: 'middle' });
      T(s, r[1], { x: x + 2.3, y, w: w - 2.5, h: 0.78, fontSize: 24, bold: true, valign: 'middle', italic: i === 1 });
    });
    T(s, o.def, { x, y: 5.45, w, h: 0.9, fontSize: 17, color: C.ice, objectName: 'Definição' });
  };
  R.wordgrid = (s, o) => {
    bg(s); title(s, o.title, o.k);
    o.items.forEach((it, i) => {
      const cw = (W - 1.6 - 0.4) / 2, x = 0.8 + (i % 2) * (cw + 0.4), y = 1.95 + Math.floor(i / 2) * 2.4, ch = 2.1;
      s.addShape(S.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, rectRadius: 0.18, fill: { color: C.card }, line: { color: C.blue, width: 1, transparency: 40 }, objectName: 'Cartão ' + it[0] });
      photo(s, it[3], x + 0.3, y + 0.3, 1.5, 1.5, { round: true }); ring(s, x + 1.05, y + 1.05, 1.68, C.orange, 2);
      T(s, it[0], { x: x + 2.1, y: y + 0.25, w: cw - 2.3, h: 0.6, fontSize: it[0].length > 18 ? 20 : 24, bold: true });
      T(s, [{ text: 'BR  ', options: { color: C.orange, bold: true, fontSize: 12 } }, { text: it[1], options: { fontSize: 16, color: C.ice } }], { x: x + 2.1, y: y + 0.92, w: cw - 2.3, h: 0.42 });
      T(s, [{ text: 'EN  ', options: { color: C.orange, bold: true, fontSize: 12 } }, { text: it[2], options: { fontSize: 16, color: C.ice, italic: true } }], { x: x + 2.1, y: y + 1.38, w: cw - 2.3, h: 0.42 });
    });
  };
  R.trio = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const tw = (W - 1.6 - 0.8) / 3;
    o.items.forEach((it, i) => {
      const x = 0.8 + i * (tw + 0.4);
      photo(s, it[0], x, 1.95, tw, 2.75, { name: it[1] });
      s.addShape(S.RECTANGLE, { x, y: 4.7, w: tw, h: 0.07, fill: { color: i === 0 ? C.orange : C.blue }, line: { type: 'none' } });
      T(s, it[1], { x, y: 4.95, w: tw, h: 0.5, fontSize: 24, bold: true });
      T(s, it[2], { x, y: 5.5, w: tw, h: 1.0, fontSize: 15, color: C.light });
    });
  };
  R.code = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const parts = o.parts, tw = (W - 1.6) / parts.length;
    parts.forEach((p, i) => {
      const x = 0.8 + i * tw;
      T(s, p[0], { x, y: 2.2, w: tw, h: 1.6, fontSize: 96, bold: true, align: 'center', valign: 'middle', color: i === 0 ? C.light : i === 1 ? C.white : C.orange });
      s.addShape(S.RECTANGLE, { x: x + 0.5, y: 4.0, w: tw - 1.0, h: 0.06, fill: { color: C.blue }, line: { type: 'none' } });
      dot(s, x + tw / 2, 4.03, 0.28, C.orange);
      T(s, p[1], { x: x + 0.2, y: 4.35, w: tw - 0.4, h: 0.5, fontSize: 22, bold: true, align: 'center' });
      T(s, p[2], { x: x + 0.3, y: 4.9, w: tw - 0.6, h: 0.9, fontSize: 14, align: 'center', color: C.light });
    });
  };
  R.rows = (s, o) => {
    bg(s); title(s, o.title, o.k);
    const x0 = 0.8, lw = 3.0, cw = (W - 1.6 - lw) / 2;
    o.head.forEach((h, j) => {
      const x = x0 + lw + j * cw;
      photo(s, h[1], x + cw / 2 - 0.6, 1.75, 1.2, 1.2, { round: true }); ring(s, x + cw / 2, 2.35, 1.4, j ? C.orange : C.blue, 2.5);
      T(s, h[0], { x, y: 3.05, w: cw, h: 0.5, fontSize: 24, bold: true, align: 'center' });
    });
    o.rows.forEach((r, i) => {
      const y = 3.75 + i * 0.85;
      s.addShape(S.ROUNDED_RECTANGLE, { x: x0, y, w: W - 1.6, h: 0.72, rectRadius: 0.12, fill: { color: C.card }, line: { type: 'none' } });
      T(s, r[0], { x: x0 + 0.3, y, w: lw - 0.3, h: 0.72, fontSize: 16, bold: true, color: C.orange, valign: 'middle' });
      [r[1], r[2]].forEach((c, j) => T(s, c, { x: x0 + lw + j * cw, y, w: cw, h: 0.72, fontSize: 17, align: 'center', valign: 'middle' }));
    });
  };
  R.quiz = (s, o) => {
    bg(s);
    ring(s, 11.2, 2.2, 3.6, C.blue, 2, 50); T(s, '?', { x: 9.4, y: 0.4, w: 3.6, h: 3.6, fontSize: 180, bold: true, color: C.orange, align: 'center', valign: 'middle' });
    T(s, 'PERGUNTA RÁPIDA', { x: 0.8, y: 0.8, w: 6, h: 0.4, fontSize: 13, bold: true, color: C.orange, charSpacing: 4 });
    T(s, o.q, { x: 0.8, y: 1.3, w: 8.3, h: 1.9, fontSize: 32, bold: true });
    o.opts.forEach((op, i) => {
      const y = 3.55 + i * 0.95;
      s.addShape(S.ROUNDED_RECTANGLE, { x: 0.8, y, w: 8.3, h: 0.75, rectRadius: 0.375, fill: { color: C.card }, line: { color: C.blue, width: 1 }, objectName: 'Opção ' + 'ABC'[i] });
      dot(s, 1.2, y + 0.375, 0.55, C.blue); T(s, 'ABC'[i], { x: 0.925, y: y + 0.1, w: 0.55, h: 0.55, fontSize: 16, bold: true, align: 'center', valign: 'middle' });
      T(s, op, { x: 1.7, y, w: 7.2, h: 0.75, fontSize: 19, valign: 'middle' });
    });
  };

  for (let i = 0; i < L.slides.length; i++) {
    const o = L.slides[i];
    const s = pres.addSlide();
    if (o.t === 'orbit' || o.t === 'icons') for (const it of o.items) if (typeof it[2] === 'string' && !it[2].startsWith('image/')) it[2] = await icon(it[2]);
    R[o.t](s, o);
    foot(s, i + 1);
    s.addNotes(`[${L.code} · Slide ${i + 1}/${L.slides.length} · ${o.dur || ''}]\n\n${o.notes}${o.prezi ? '\n\nPREZI: ' + o.prezi : ''}`);
  }
  return pres;
}

(async () => {
  await overlays();
  fs.mkdirSync(OUT, { recursive: true });
  for (const L of LESSONS) {
    const f = path.join(OUT, L.file);
    await (await build(L)).writeFile({ fileName: f });
    await applyTheme(f, THEME);
    console.log(f, L.slides.length);
  }
})();

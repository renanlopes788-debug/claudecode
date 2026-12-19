// Uso: node render.cjs guia.pt.html [saida.pdf] [dir-png]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await p.goto('file://' + path.resolve(__dirname, process.argv[2]), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const issues = await p.evaluate(() => {
    const mm = 96 / 25.4, out = [];
    document.querySelectorAll('.page').forEach((pg, i) => {
      if (pg.classList.contains('full') || pg.classList.contains('part')) return;
      const r = pg.getBoundingClientRect(); const limit = r.bottom - 18 * mm; let max = 0;
      pg.querySelectorAll('*').forEach(el => {
        if (el.closest('.foot') || el.classList.contains('ghost') || el.closest('svg')) return;
        const st = getComputedStyle(el); if (st.position === 'absolute') return;
        const bb = el.getBoundingClientRect(); if (bb.height && bb.bottom > max) max = bb.bottom;
      });
      const free = (limit - max) / mm;
      if (free < 0) out.push(`p${i + 1}: transborda ${(-free).toFixed(1)} mm`);
      else if (free > 30) out.push(`p${i + 1}: ${free.toFixed(0)} mm livres`);
    });
    return out;
  });
  console.log(issues.join('\n') || 'sem problemas');
  if (process.argv[3]) await p.pdf({ path: process.argv[3], format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (process.argv[4]) {
    const pages = await p.$$('.page');
    for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${process.argv[4]}/p${String(i + 1).padStart(2, '0')}.png` });
  }
  await b.close();
})();

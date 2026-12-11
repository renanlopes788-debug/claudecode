// Renderiza manual.html em PDF e verifica páginas com conteúdo a transbordar.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, process.argv[3] || 'manual.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const issues = await p.evaluate(() => {
    const mm = 96 / 25.4, out = [];
    document.querySelectorAll('.page').forEach((pg, i) => {
      if (pg.classList.contains('full')) return;
      const r = pg.getBoundingClientRect();
      const limit = r.bottom - (pg.classList.contains('opener') ? 10 : 18) * mm;
      let max = 0;
      pg.querySelectorAll('*').forEach(el => {
        if (el.closest('.foot') || el.classList.contains('ghost')) return;
        const st = getComputedStyle(el); if (st.position === 'absolute' && !el.closest('.ht')) return;
        const b = el.getBoundingClientRect(); if (b.height && b.bottom > max) max = b.bottom;
      });
      const free = (limit - max) / mm;
      if (free < 0) out.push(`p${i + 1}: transborda ${(-free).toFixed(1)} mm`);
      else if (free > 60) out.push(`p${i + 1}: ${free.toFixed(0)} mm livres`);
    });
    return out;
  });
  console.log(issues.join('\n') || 'sem problemas');
  if (process.argv[2]) await p.pdf({ path: process.argv[2], format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();

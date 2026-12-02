import path from 'node:path';
import fs from 'node:fs';
import PDFDocument from 'pdfkit';
import { config } from '../config.js';

/**
 * Generates the launch set of library documents as real, printable PDFs in the ORBE style.
 * Reference data is from ASME B36.10M / B36.19M / B16.5 / B16.9 and must be checked against
 * the current edition of each code before use on a project (stated on every page).
 */
const F = (p) => path.join(config.root, 'node_modules', '@fontsource', p);
const C = { ink: '#0e0d0b', muted: '#6d665c', sand: '#d8ccb7', bone: '#ebe4d7', navy: '#0b1f44' };

function newDoc(title) {
  const doc = new PDFDocument({ size: 'A4', margins: { top: 64, bottom: 64, left: 56, right: 56 }, bufferPages: true, info: { Title: title, Author: 'ORBE' } });
  doc.registerFont('serif', F('fraunces/files/fraunces-latin-300-normal.woff'));
  doc.registerFont('serif-i', F('fraunces/files/fraunces-latin-300-italic.woff'));
  doc.registerFont('sans', F('inter-tight/files/inter-tight-latin-400-normal.woff'));
  doc.registerFont('sans-m', F('inter-tight/files/inter-tight-latin-500-normal.woff'));
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((r) => doc.on('end', () => r(Buffer.concat(chunks))));
  return { doc, done };
}

function cover(doc, kicker, title, subtitle) {
  doc.rect(0, 0, doc.page.width, doc.page.height).fill(C.bone);
  doc.font('sans-m').fontSize(8).fillColor(C.navy).text('O R B E', 56, 64, { characterSpacing: 2 });
  doc.font('sans-m').fontSize(8).fillColor(C.muted).text(kicker.toUpperCase(), 56, 300, { characterSpacing: 1.6 });
  doc.font('serif').fontSize(40).fillColor(C.ink).text(title, 56, 324, { width: doc.page.width - 112, lineGap: -4 });
  if (subtitle) doc.moveDown(0.6).font('serif-i').fontSize(15).fillColor(C.muted).text(subtitle, { width: 380 });
  doc.font('sans').fontSize(8).fillColor(C.muted).text(`ORBE Technical Library · ${new Date().getFullYear()}`, 56, doc.page.height - 90);
  doc.addPage();
}

function h(doc, text) {
  if (doc.y > doc.page.height - 160) doc.addPage();
  doc.moveDown(0.8).font('serif').fontSize(20).fillColor(C.ink).text(text, 56);
  doc.moveDown(0.4);
}
function p(doc, text) {
  doc.font('sans').fontSize(9.5).fillColor(C.ink).text(text, 56, doc.y, { width: doc.page.width - 112, lineGap: 2 });
  doc.moveDown(0.5);
}

function table(doc, headers, rows, widths) {
  const x0 = 56;
  const W = doc.page.width - 112;
  const ws = widths || headers.map(() => W / headers.length);
  const rowH = 17;
  const drawHead = () => {
    let x = x0;
    doc.rect(x0, doc.y, W, rowH + 2).fill(C.ink);
    const y = doc.y + 5;
    headers.forEach((hd, i) => {
      doc.font('sans-m').fontSize(7.5).fillColor('#f5f1ea').text(hd, x + 5, y, { width: ws[i] - 10, lineBreak: false });
      x += ws[i];
    });
    doc.y += rowH + 2;
  };
  drawHead();
  rows.forEach((r, ri) => {
    doc.font('sans').fontSize(8);
    const hgt = Math.max(rowH, ...r.map((cell, i) => doc.heightOfString(String(cell), { width: ws[i] - 10 }) + 9));
    if (doc.y + hgt > doc.page.height - 72) {
      doc.addPage();
      drawHead();
    }
    if (ri % 2 === 0) doc.rect(x0, doc.y, W, hgt).fill('#f3eee5');
    let x = x0;
    const y = doc.y + 5;
    r.forEach((cell, i) => {
      doc.font(i === 0 ? 'sans-m' : 'sans').fontSize(8).fillColor(C.ink).text(String(cell), x + 5, y, { width: ws[i] - 10 });
      x += ws[i];
    });
    doc.y = y - 5 + hgt;
  });
  doc.moveDown(0.8);
}

function footer(doc, title) {
  const range = doc.bufferedPageRange();
  for (let i = 1; i < range.count; i++) {
    doc.switchToPage(i);
    doc.font('sans').fontSize(7).fillColor(C.muted)
      .text(`${title} · ORBE`, 56, doc.page.height - 44, { lineBreak: false })
      .text(`Reference only — verify against the current code edition and project specification · ${i}`, 220, doc.page.height - 44, { width: doc.page.width - 276, align: 'right', lineBreak: false });
  }
}

/* --- Reference data --------------------------------------------------- */
export const PIPE = [
  // NPS, DN, OD mm, Sch10(S), Sch40/STD, Sch80/XS, Sch160
  ['1/2', 15, 21.3, 2.11, 2.77, 3.73, 4.78],
  ['3/4', 20, 26.7, 2.11, 2.87, 3.91, 5.56],
  ['1', 25, 33.4, 2.77, 3.38, 4.55, 6.35],
  ['1 1/2', 40, 48.3, 2.77, 3.68, 5.08, 7.14],
  ['2', 50, 60.3, 2.77, 3.91, 5.54, 8.74],
  ['3', 80, 88.9, 3.05, 5.49, 7.62, 11.13],
  ['4', 100, 114.3, 3.05, 6.02, 8.56, 13.49],
  ['6', 150, 168.3, 3.40, 7.11, 10.97, 18.26],
  ['8', 200, 219.1, 3.76, 8.18, 12.70, 23.01],
  ['10', 250, 273.1, 4.19, 9.27, 15.09, 28.58],
  ['12', 300, 323.9, 4.57, 10.31, 17.48, 33.32],
  ['14', 350, 355.6, 6.35, 11.13, 19.05, 35.71],
  ['16', 400, 406.4, 6.35, 12.70, 21.44, 40.49],
  ['18', 450, 457.0, 6.35, 14.27, 23.83, 45.24],
  ['20', 500, 508.0, 6.35, 15.09, 26.19, 50.01],
  ['24', 600, 610.0, 6.35, 17.48, 30.96, 59.54],
];
export const BOLTING = [
  // NPS, Class 150 (n × dia), Class 300 (n × dia)
  ['1/2', '4 × 1/2″', '4 × 1/2″'], ['3/4', '4 × 1/2″', '4 × 5/8″'], ['1', '4 × 1/2″', '4 × 5/8″'], ['1 1/2', '4 × 1/2″', '4 × 3/4″'],
  ['2', '4 × 5/8″', '8 × 5/8″'], ['3', '4 × 5/8″', '8 × 3/4″'], ['4', '8 × 5/8″', '8 × 3/4″'], ['6', '8 × 3/4″', '12 × 3/4″'],
  ['8', '8 × 3/4″', '12 × 7/8″'], ['10', '12 × 7/8″', '16 × 1″'], ['12', '12 × 7/8″', '16 × 1 1/8″'], ['14', '12 × 1″', '20 × 1 1/8″'],
  ['16', '16 × 1″', '20 × 1 1/4″'], ['18', '16 × 1 1/8″', '24 × 1 1/4″'], ['20', '20 × 1 1/8″', '24 × 1 1/4″'], ['24', '20 × 1 1/4″', '24 × 1 1/2″'],
];
const nps = (s) => s.split(' ').reduce((a, x) => a + (x.includes('/') ? Number(x.split('/')[0]) / Number(x.split('/')[1]) : Number(x)), 0);
const ABBR = [
  ['BOP', 'Bottom of pipe'], ['TOS', 'Top of steel'], ['CL / ℄', 'Centreline'], ['EL', 'Elevation'], ['NPS', 'Nominal pipe size (in)'], ['DN', 'Nominal diameter (mm)'],
  ['SCH', 'Schedule (wall thickness series)'], ['STD / XS / XXS', 'Standard / extra strong / double extra strong'], ['BW', 'Butt weld'], ['SW', 'Socket weld'],
  ['THD / NPT', 'Threaded / National Pipe Thread'], ['WN', 'Weld neck flange'], ['SO', 'Slip-on flange'], ['BL', 'Blind flange'], ['RF / FF / RTJ', 'Raised face / flat face / ring-type joint'],
  ['LR / SR', 'Long radius / short radius elbow'], ['ELL', 'Elbow'], ['RED / ECC RED', 'Reducer / eccentric reducer'], ['P&ID', 'Piping and instrumentation diagram'],
  ['ISO', 'Isometric drawing'], ['MTO', 'Material take-off'], ['IFC', 'Issued for construction'], ['RFI', 'Request for information'], ['WPS', 'Welding procedure specification'],
  ['PQR', 'Procedure qualification record'], ['WPQ', 'Welder performance qualification'], ['NDT / NDE', 'Non-destructive testing / examination'], ['RT / UT / PT / MT / VT', 'Radiographic / ultrasonic / penetrant / magnetic particle / visual'],
  ['PWHT', 'Post-weld heat treatment'], ['PMI', 'Positive material identification'], ['HT', 'Hydrostatic test'], ['QA / QC', 'Quality assurance / quality control'],
  ['PPE', 'Personal protective equipment'], ['LOTO', 'Lockout / tagout'], ['PTW', 'Permit to work'], ['JSA', 'Job safety analysis'],
];
const CONV = [
  ['1 in', '25.4 mm'], ['1 ft', '304.8 mm'], ['1 mm', '0.03937 in'], ['1 m', '3.2808 ft'], ['1 psi', '0.0689 bar'], ['1 bar', '14.504 psi'], ['1 MPa', '10 bar'],
  ['1 kg', '2.2046 lb'], ['1 lb', '0.4536 kg'], ['1 US gal', '3.785 L'], ['1 N·m', '0.7376 lbf·ft'], ['1 lbf·ft', '1.3558 N·m'], ['°F', '°C × 9/5 + 32'], ['°C', '(°F − 32) × 5/9'],
];

/* --- Documents -------------------------------------------------------- */
export async function handbook() {
  const title = 'Industrial Piping and Boilermaking';
  const { doc, done } = newDoc(title);
  cover(doc, 'Technical reference handbook', 'Industrial Piping and Boilermaking: A Technical Reference Handbook', 'Pipe, fittings, flanges, take-offs, welding and inspection — the numbers you need on site.');
  h(doc, '1. How to use this handbook');
  p(doc, 'This handbook collects the reference data a pipefitter, welder or boilermaker uses every day: pipe dimensions and wall thickness by schedule, flange bolting, fitting take-offs, cut-length calculation, abbreviations and unit conversions. Values follow ASME B36.10M (carbon steel), B36.19M (stainless "S" schedules), B16.5 (flanges) and B16.9 (butt-weld fittings). Always confirm against the project specification and the current code edition before fabrication.');
  h(doc, '2. Pipe dimensions and wall thickness (mm)');
  p(doc, 'Outside diameter is fixed for each NPS; the schedule changes the wall thickness and therefore the inside diameter. For NPS 14 and above, Schedule 10 is shown for carbon steel.');
  table(doc, ['NPS', 'DN', 'OD', 'Sch 10(S)', 'Sch 40 / STD*', 'Sch 80 / XS*', 'Sch 160'], PIPE.map((r) => r.map((v, i) => (i >= 2 ? Number(v).toFixed(2) : v))), [52, 44, 64, 82, 88, 82, 71]);
  p(doc, '* For NPS 10 and above, STD is 9.53 mm and XS is 12.70 mm, which differ from Sch 40 / Sch 80. Check the line class.');
  h(doc, '3. Flange bolting — ASME B16.5 (number × diameter)');
  table(doc, ['NPS', 'Class 150', 'Class 300'], BOLTING, [120, 181, 182]);
  p(doc, 'Tighten in a star (cross) pattern in at least three passes: 30 %, 60 %, 100 % of target torque, then a final circular pass at 100 %. Use new gaskets; never re-use spiral-wound gaskets.');
  h(doc, '4. Fitting take-offs (centre to face)');
  p(doc, 'Long-radius 90° elbow: 1.5 × NPS (in) = 38.1 × NPS (mm). Long-radius 45° elbow: 0.625 × NPS (in) ≈ 15.9 × NPS (mm). 90° + 45° combination: ≈ 54 × NPS (mm). Short-radius 90°: 1.0 × NPS (in) = 25.4 × NPS (mm).');
  table(doc, ['NPS', 'LR 90° (mm)', 'LR 45° (mm)', 'SR 90° (mm)'], PIPE.slice(2).map((r) => [r[0], (38.1 * nps(r[0])).toFixed(1), (15.9 * nps(r[0])).toFixed(1), (25.4 * nps(r[0])).toFixed(1)]), [120, 121, 121, 121]);
  h(doc, '5. Cut length');
  p(doc, 'Cut length = centre-to-centre dimension − take-off of fitting A − take-off of fitting B − root gap × number of welds.');
  p(doc, 'Example: 4″ line, 1,500 mm centre to centre, LR 90° at both ends, 3 mm root gap. Take-offs 2 × 152.4 = 304.8 mm; gaps 2 × 3 = 6 mm. Cut length = 1,500 − 304.8 − 6 = 1,189.2 mm (3′ 10 13/16″).');
  h(doc, '6. Welding sequence and good practice');
  p(doc, 'Bevel 37.5° ± 2.5°, root face 1.6 mm ± 0.8 mm, root gap per WPS (typically 2–4 mm). Clean 25 mm each side to bright metal. Tack with the root process; feather tacks before welding over them. Respect preheat and interpass limits from the WPS; measure with temperature sticks or a contact thermometer. Stainless and duplex: back purge until oxygen is below the WPS limit (often < 0.5 %), keep heat input low and interpass ≤ 150 °C.');
  h(doc, '7. Inspection and testing');
  p(doc, 'Visual inspection (VT) on every weld. Volumetric NDT (RT or UT) and surface NDT (PT or MT) to the percentage required by the line class. Common defects: porosity (gas shielding, moisture), lack of fusion (low heat, wrong angle), undercut (high current, travel speed), cracks (hydrogen, restraint, missing preheat). Hydrostatic test typically at 1.5 × design pressure (ASME B31.3), hold time as specified, with temporary blinds and calibrated gauges.');
  h(doc, '8. Abbreviations');
  table(doc, ['Abbreviation', 'Meaning'], ABBR, [140, 343]);
  h(doc, '9. Unit conversions');
  table(doc, ['From', 'To'], CONV, [160, 323]);
  footer(doc, title);
  doc.end();
  return done;
}

export async function quickTables() {
  const title = 'Quick reference tables';
  const { doc, done } = newDoc(title);
  cover(doc, 'Quick reference', 'Pipe, flange and take-off tables', 'Pocket-format data for the shop and the field.');
  h(doc, 'Pipe — OD and wall thickness (mm)');
  table(doc, ['NPS', 'DN', 'OD', 'Sch 10(S)', 'Sch 40', 'Sch 80', 'Sch 160'], PIPE.map((r) => r.map((v, i) => (i >= 2 ? Number(v).toFixed(2) : v))), [52, 44, 64, 82, 88, 82, 71]);
  h(doc, 'Flange bolting — ASME B16.5');
  table(doc, ['NPS', 'Class 150', 'Class 300'], BOLTING, [120, 181, 182]);
  h(doc, 'Take-offs (mm)');
  table(doc, ['NPS', 'LR 90°', 'LR 45°', '90° + 45°'], PIPE.slice(2).map((r) => [r[0], (38.1 * nps(r[0])).toFixed(1), (15.9 * nps(r[0])).toFixed(1), (54 * nps(r[0])).toFixed(1)]), [120, 121, 121, 121]);
  h(doc, 'Unit conversions');
  table(doc, ['From', 'To'], CONV, [160, 323]);
  footer(doc, title);
  doc.end();
  return done;
}

export async function checklist(kind) {
  const lists = {
    'pre-weld': ['Pre-weld checklist', ['WPS available at the workplace and correct revision', 'Welder qualified for process, position and material (WPQ valid)', 'Material identified (heat number / PMI if required)', 'Bevel angle, root face and root gap checked', 'Joint clean, dry, free of paint, oil and rust (25 mm each side)', 'Alignment / hi-lo within tolerance', 'Preheat applied and measured', 'Back purge in place for stainless / duplex', 'Consumables correct and stored per WPS (ovens for low-hydrogen)', 'Hot work permit signed, fire watch and extinguisher present', 'Weld number marked on joint and isometric']],
    hydrotest: ['Hydrostatic test checklist', ['Test package complete: isometrics, P&IDs, test limits marked', 'All welds released by NDT and visual inspection', 'Temporary blinds and gaskets installed and listed', 'Instruments, control valves and expansion joints isolated or removed', 'Calibrated gauges (2) with certificates, range 1.5–4 × test pressure', 'Vents at high points and drains at low points', 'Test pressure and hold time per specification confirmed', 'Area barricaded, personnel informed', 'Pressure raised in steps; leaks checked at each step', 'Depressurise, drain, dry and remove temporary blinds; record signed']],
    'toolbox-talk': ['Toolbox talk checklist', ['Job and location described to the crew', 'Permits signed and displayed (hot work, confined space, height)', 'Hazards identified: fire, fall, pressure, lifting, energy', 'Controls agreed: barriers, fire watch, LOTO, gas test', 'PPE checked: hard hat, glasses, gloves, boots, harness, hearing', 'Emergency: muster point, first aider, eye wash, phone numbers', 'Questions from the crew answered', 'Attendance signed']],
  };
  const [title, items] = lists[kind];
  const { doc, done } = newDoc(title);
  cover(doc, 'Checklist', title, 'Tick every line before you start. Sign at the bottom.');
  h(doc, title);
  for (const it of items) {
    if (doc.y > doc.page.height - 100) doc.addPage();
    const y = doc.y;
    doc.circle(64, y + 6, 5).lineWidth(0.8).strokeColor(C.ink).stroke();
    doc.font('sans').fontSize(10).fillColor(C.ink).text(it, 80, y, { width: doc.page.width - 136 });
    doc.moveDown(0.7);
  }
  doc.moveDown(2);
  ['Name', 'Signature', 'Date'].forEach((l) => {
    doc.font('sans').fontSize(8).fillColor(C.muted).text(l.toUpperCase(), 56, doc.y, { characterSpacing: 1 });
    doc.moveTo(56, doc.y + 18).lineTo(300, doc.y + 18).lineWidth(0.5).strokeColor(C.ink).stroke();
    doc.moveDown(2.2);
  });
  footer(doc, title);
  doc.end();
  return done;
}

export async function glossaryPdf() {
  const terms = JSON.parse(fs.readFileSync(path.join(config.root, 'server', 'content', 'glossary.json'), 'utf8'));
  const title = 'Technical glossary EN — PT — FR';
  const { doc, done } = newDoc(title);
  cover(doc, 'Glossary', 'Technical glossary EN — PT — FR', `${terms.length} terms for piping, welding, safety and inspection.`);
  const cats = [...new Set(terms.map((t) => t.category))];
  for (const c of cats) {
    h(doc, c[0].toUpperCase() + c.slice(1));
    table(doc, ['English', 'Português', 'Français'], terms.filter((t) => t.category === c).map((t) => [t.en, t.pt, t.fr]), [161, 161, 161]);
  }
  footer(doc, title);
  doc.end();
  return done;
}

export async function template(kind) {
  const forms = {
    'daily-report': ['Daily report', ['Project / unit', 'Date', 'Shift', 'Foreman', 'Crew (names and trades)', 'Work completed (lines, spools, weld numbers)', 'Joints welded / fitted', 'Hours worked / overtime', 'Delays and causes', 'Safety observations / near misses', 'Materials required', 'Plan for next shift']],
    rfi: ['Request for information (RFI)', ['RFI number', 'Date', 'Project / area', 'Drawing / isometric and revision', 'Line number', 'Description of the issue', 'Proposed solution', 'Impact on schedule', 'Raised by', 'Answer from engineering', 'Answered by / date']],
    cv: ['CV template — trades', ['Name', 'Trade and headline', 'Contact (email, phone, city, country)', 'Profile (3 lines)', 'Processes and positions', 'Codes and standards', 'Materials and pipe sizes', 'Experience (most recent first: company, role, dates, scope)', 'Certifications (number, issuer, expiry)', 'Languages and level', 'Availability and mobility']],
  };
  const [title, fields] = forms[kind];
  const { doc, done } = newDoc(title);
  cover(doc, 'Template', title, 'Print, or fill digitally.');
  h(doc, title);
  for (const f of fields) {
    if (doc.y > doc.page.height - 110) doc.addPage();
    doc.font('sans-m').fontSize(7.5).fillColor(C.muted).text(f.toUpperCase(), 56, doc.y, { characterSpacing: 1 });
    const big = /Description|Work completed|Experience|Answer|Proposed|Profile|Crew/.test(f);
    const hgt = big ? 64 : 22;
    doc.rect(56, doc.y + 4, doc.page.width - 112, hgt).lineWidth(0.5).strokeColor(C.sand).stroke();
    doc.y += hgt + 16;
  }
  footer(doc, title);
  doc.end();
  return done;
}

export async function coursePdf(lang) {
  const pack = JSON.parse(fs.readFileSync(path.join(config.root, 'server', 'content', lang, 'course.json'), 'utf8'));
  const title = `${pack.native.en} for the trades — course phrasebook`;
  const { doc, done } = newDoc(title);
  cover(doc, 'Course document', title, 'All lesson phrases with Portuguese and English translations, by level.');
  for (const lv of pack.levels) for (const u of lv.units) for (const l of u.lessons) {
    h(doc, `${lv.level} · ${l.title.en}`);
    table(doc, [pack.native.en, 'Português'], l.phrases.map((x) => [x.t, x.pt]), [260, 223]);
  }
  footer(doc, title);
  doc.end();
  return done;
}

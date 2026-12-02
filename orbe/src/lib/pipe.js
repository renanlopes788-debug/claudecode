/** Pipe cut-length maths shared by the website calculator, the app tools and the tests. */
export const NPS_SIZES = [0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24];
// Long-radius take-offs (mm) per inch of NPS
export const TAKEOFF = { none: 0, lr90: 38.1, lr45: 15.9, lr90_45: 54 };
export const MM_PER_IN = 25.4;

/** Cut = centre-to-centre − take-off A − take-off B − root gap × welds (a fitting at an end = one weld). */
export function cutLength({ c2c, nps, a, b, gap }) {
  const tA = TAKEOFF[a] * nps;
  const tB = TAKEOFF[b] * nps;
  const joints = (a !== 'none' ? 1 : 0) + (b !== 'none' ? 1 : 0);
  const gaps = joints * gap;
  return { cut: c2c - tA - tB - gaps, takeoffs: tA + tB, gaps };
}

/** mm → feet-inches to the nearest 1/16″ */
export function toFtIn(mm) {
  const sixteenths = Math.round((Math.abs(mm) / MM_PER_IN) * 16);
  const ft = Math.floor(sixteenths / 192);
  const rem = sixteenths - ft * 192;
  const inch = Math.floor(rem / 16);
  let frac = rem % 16;
  let den = 16;
  while (frac && frac % 2 === 0) {
    frac /= 2;
    den /= 2;
  }
  return `${mm < 0 ? '−' : ''}${ft}′ ${inch}${frac ? ` ${frac}/${den}` : ''}″`;
}

/** feet + inches (decimal or "10 13/16") → mm */
export function ftInToMm(ft, inches) {
  const parseIn = (s) => String(s || '0').trim().split(/\s+/).reduce((a, x) => a + (x.includes('/') ? Number(x.split('/')[0]) / Number(x.split('/')[1]) : Number(x) || 0), 0);
  return (Number(ft) || 0) * 304.8 + parseIn(inches) * MM_PER_IN;
}

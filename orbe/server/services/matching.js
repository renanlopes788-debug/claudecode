import { levelRank } from '../lib/domain.js';
import { parseJson, today } from '../lib/util.js';

/**
 * Professional ↔ vacancy matching. Transparent, explainable scoring (0–100) so that the
 * professional, the company and the HR team all see *why* a match was proposed.
 *
 *   trade 30 · certifications 20 · processes 10 · positions 10 · location/mobility 10
 *   standards 5 · materials 5 · experience 5 · availability 5      (= 100)
 *   × 0.8 for each required language the professional does not meet
 *
 * Hard filters: professional unavailable, or a different trade with no relation → no match.
 */
const RELATED = {
  pipefitter: ['welder', 'supervisor'],
  welder: ['pipefitter', 'boilermaker'],
  boilermaker: ['fabricator', 'welder'],
  fabricator: ['boilermaker'],
  supervisor: ['pipefitter'],
  designer: [],
};

const norm = (s) => String(s || '').toLowerCase().replace(/[\s\-_.]/g, '');

/** A 6G (or 6GR) pipe qualification covers all pipe and plate groove positions. */
export function positionsCovered(have, required) {
  const h = new Set(have.map((x) => x.toUpperCase()));
  const all6 = h.has('6G') || h.has('6GR');
  return required.filter((p) => {
    const P = p.toUpperCase();
    if (h.has(P)) return true;
    if (all6 && /G$/.test(P) && P !== '6GR') return true;
    if (h.has('6GR') && P === '6GR') return true;
    return false;
  });
}

const coverage = (have, required, matcher = (a, b) => norm(a) === norm(b)) => {
  if (!required?.length) return { ratio: 1, missing: [] };
  const missing = required.filter((r) => !have.some((h) => matcher(h, r)));
  return { ratio: (required.length - missing.length) / required.length, missing };
};

export function scoreMatch(full, vacancy) {
  const p = full.profile || {};
  const req = typeof vacancy.requirements === 'string' ? parseJson(vacancy.requirements, {}) : vacancy.requirements || {};
  const reasons = [];
  if (!p.trade || p.availability === 'unavailable') return { score: 0, eligible: false, reasons: [{ key: 'unavailable', ok: false }] };

  let score = 0;
  let related = false;
  // Trade
  if (p.trade === vacancy.trade) {
    score += 30;
    reasons.push({ key: 'trade', ok: true });
  } else if (RELATED[p.trade]?.includes(vacancy.trade)) {
    score += 15;
    related = true;
    reasons.push({ key: 'trade_related', ok: true });
  } else {
    return { score: 0, eligible: false, reasons: [{ key: 'trade', ok: false }] };
  }

  // Certifications (valid only)
  const certs = full.certifications.filter((c) => !c.expires_at || c.expires_at >= today()).flatMap((c) => [c.name, c.code].filter(Boolean));
  const c = coverage(certs, req.certifications, (h, r) => norm(h).includes(norm(r)));
  score += 20 * c.ratio;
  if (req.certifications?.length) reasons.push({ key: 'certifications', ok: !c.missing.length, missing: c.missing });

  // Processes & positions
  const pr = coverage(p.welding_processes || [], req.processes);
  score += 10 * pr.ratio;
  if (req.processes?.length) reasons.push({ key: 'processes', ok: !pr.missing.length, missing: pr.missing });
  const reqPos = req.positions || [];
  const posOk = positionsCovered(p.welding_positions || [], reqPos);
  score += 10 * (reqPos.length ? posOk.length / reqPos.length : 1);
  if (reqPos.length) reasons.push({ key: 'positions', ok: posOk.length === reqPos.length, missing: reqPos.filter((x) => !posOk.includes(x)) });

  // Location / mobility
  const country = norm(vacancy.country);
  const home = norm(p.country);
  const mobile = (p.mobility_countries || []).map(norm);
  let loc = 0;
  if (!country || country === home) loc = 10;
  else if (mobile.includes(country)) loc = 10;
  else if (p.relocation) loc = 8;
  else if (p.travel) loc = 6;
  score += loc;
  reasons.push({ key: 'location', ok: loc >= 8 });

  // Standards & materials
  const st = coverage(p.standards || [], req.standards);
  score += 5 * st.ratio;
  if (req.standards?.length) reasons.push({ key: 'standards', ok: !st.missing.length, missing: st.missing });
  const ma = coverage(p.materials || [], req.materials);
  score += 5 * ma.ratio;
  if (req.materials?.length) reasons.push({ key: 'materials', ok: !ma.missing.length, missing: ma.missing });

  // Experience
  const years = p.years_experience ?? 0;
  const min = req.minYears || 0;
  score += min ? 5 * Math.min(1, years / min) : 5;
  if (min) reasons.push({ key: 'experience', ok: years >= min, detail: `${years}/${min}` });

  // Availability
  score += { immediate: 5, '30d': 3, '90d': 1 }[p.availability] ?? 0;
  reasons.push({ key: 'availability', ok: p.availability === 'immediate', detail: p.availability });

  // Languages (multiplicative penalty)
  for (const l of req.languages || []) {
    const mine = full.languages.find((x) => x.language === l.language);
    const ok = mine && levelRank(mine.level) >= levelRank(l.level);
    if (!ok) score *= 0.8;
    reasons.push({ key: 'language', ok: !!ok, detail: `${l.language.toUpperCase()} ${l.level}`, verified: mine?.source === 'orbe' });
  }

  // A related trade never outranks the exact trade.
  if (related) score *= 0.75;
  return { score: Math.round(score), eligible: true, reasons };
}

/** Keywords of a vacancy, used to rank experience and photos for a tailored CV. */
export function vacancyKeywords(vacancy) {
  if (!vacancy) return [];
  const req = typeof vacancy.requirements === 'string' ? parseJson(vacancy.requirements, {}) : vacancy.requirements || {};
  return [vacancy.title, vacancy.trade, ...(req.certifications || []), ...(req.processes || []), ...(req.positions || []), ...(req.standards || []), ...(req.materials || []).map((m) => m.replace('_', ' '))]
    .filter(Boolean)
    .flatMap((s) => String(s).toLowerCase().split(/[\s,/]+/))
    .filter((w) => w.length > 1);
}

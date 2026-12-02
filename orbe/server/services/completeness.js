import { today } from '../lib/pure.js';

/**
 * Profile completeness: weighted checklist → score 0–100 plus ordered suggestions (keys
 * translated on the client).
 */
export function completeness(full) {
  const p = full.profile || {};
  const weld = ['welder', 'pipefitter', 'boilermaker'].includes(p.trade);
  const validCerts = full.certifications.filter((c) => !c.expires_at || c.expires_at >= today());
  const checks = [
    ['basics', 10, !!(p.headline && p.city && p.country && p.phone)],
    ['trade', 10, !!p.trade],
    ['years', 5, p.years_experience != null],
    ['experience', 15, full.experiences.length >= 1],
    ['experience_detail', 5, full.experiences.length >= 2 && full.experiences.every((e) => e.description)],
    ['certifications', 10, validCerts.length >= 1],
    ['welding', 10, !weld || (p.welding_processes?.length > 0 && p.welding_positions?.length > 0)],
    ['standards', 5, p.standards?.length > 0],
    ['materials', 5, p.materials?.length > 0],
    ['languages', 10, full.languages.length >= 1],
    ['portfolio', 10, full.portfolio.filter((x) => x.visibility === 'companies').length >= 3],
    ['summary', 5, !!(p.summary && p.summary.length > 60)],
  ];
  const score = checks.reduce((s, [, w, ok]) => s + (ok ? w : 0), 0);
  const suggestions = checks.filter(([, , ok]) => !ok).sort((a, b) => b[1] - a[1]).map(([key, weight]) => ({ key, weight }));
  const expiring = full.certifications.filter((c) => c.expires_at && c.expires_at >= today() && c.expires_at <= new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10));
  return { score, suggestions, expiring };
}

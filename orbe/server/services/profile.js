import { all, one } from '../db.js';
import { parseJson, today } from '../lib/util.js';

const J = (row, keys) => {
  if (!row) return row;
  const out = { ...row };
  for (const k of keys) out[k] = parseJson(row[k], []);
  return out;
};
export const PROFILE_JSON = ['materials', 'welding_processes', 'welding_positions', 'standards', 'mobility_countries'];

/** Everything about a professional, as used by the dashboard, CV generator and matching. */
export function loadFullProfile(userId) {
  const user = one('SELECT id, name, email, locale, created_at FROM users WHERE id = ? AND deleted_at IS NULL', userId);
  if (!user) return null;
  const profile = J(one('SELECT * FROM profiles WHERE user_id = ?', userId), PROFILE_JSON) || {};
  profile.travel = !!profile.travel;
  profile.relocation = !!profile.relocation;
  return {
    user,
    profile,
    experiences: all(`SELECT * FROM experiences WHERE user_id = ? ORDER BY COALESCE(end_date, '9999') DESC, start_date DESC`, userId).map((e) => J(e, ['tags'])),
    certifications: all(`SELECT * FROM certifications WHERE user_id = ? ORDER BY COALESCE(expires_at, '9999') DESC`, userId),
    languages: all('SELECT language, level, source FROM profile_languages WHERE user_id = ? ORDER BY language', userId),
    portfolio: all('SELECT * FROM portfolio_items WHERE user_id = ? ORDER BY sort, created_at DESC', userId),
    documents: all('SELECT d.id, d.title, d.doc_type, f.original_name, f.mime, f.size, f.created_at FROM documents d JOIN files f ON f.id = d.file_id WHERE d.user_id = ?', userId),
  };
}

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

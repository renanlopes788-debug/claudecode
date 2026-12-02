import { all, one } from '../db.js';
import { parseJson } from '../lib/util.js';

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

export { completeness } from './completeness.js';

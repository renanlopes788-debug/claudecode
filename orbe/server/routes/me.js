import { Router } from 'express';
import { all, one, run, tx } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, bad, now, parseJson, validate } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { verifyPassword } from '../lib/password.js';
import { POLICY_VERSION } from './auth.js';
import { completeness, loadFullProfile } from '../services/profile.js';
import { learningStats } from '../services/learning.js';
import { storage } from '../services/storage.js';

/** Account-wide: dashboard summary, notifications, locale, consents and GDPR/LGPD rights. */
const r = Router();
r.use(requireAuth());

r.get('/dashboard', ah(async (req, res) => {
  const u = req.user;
  const out = { notifications: all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 12', u.id).map((n) => ({ ...n, payload: parseJson(n.payload, {}) })) };
  if (u.role === 'professional') {
    const full = loadFullProfile(u.id);
    out.completeness = completeness(full);
    out.learning = learningStats(u.id);
    out.sends = {
      total: one('SELECT COUNT(*) n FROM sends WHERE user_id = ?', u.id).n,
      viewed: one("SELECT COUNT(*) n FROM sends WHERE user_id = ? AND viewed_at IS NOT NULL", u.id).n,
      interested: one("SELECT COUNT(*) n FROM sends WHERE user_id = ? AND status IN ('interested','interview','hired')", u.id).n,
      recent: all('SELECT s.id, s.status, s.created_at, c.name company, v.title vacancy FROM sends s JOIN companies c ON c.id = s.company_id LEFT JOIN vacancies v ON v.id = s.vacancy_id WHERE s.user_id = ? ORDER BY s.created_at DESC LIMIT 5', u.id),
    };
    out.saved = all('SELECT m.id, m.slug, m.title, m.category FROM bookmarks b JOIN materials m ON m.id = b.material_id WHERE b.user_id = ? ORDER BY b.created_at DESC LIMIT 5', u.id).map((m) => ({ ...m, title: parseJson(m.title, {}) }));
    out.portfolioCount = full.portfolio.length;
    out.trade = full.profile.trade;
    out.sending = one('SELECT enabled, paused FROM sending_prefs WHERE user_id = ?', u.id);
  }
  if (u.role === 'company') {
    const c = one('SELECT id, name FROM companies WHERE owner_user_id = ?', u.id);
    out.company = c;
    out.stats = {
      vacancies: one("SELECT COUNT(*) n FROM vacancies WHERE company_id = ? AND status = 'open'", c.id).n,
      received: one('SELECT COUNT(*) n FROM sends WHERE company_id = ?', c.id).n,
      interviews: one("SELECT COUNT(*) n FROM sends WHERE company_id = ? AND status = 'interview'", c.id).n,
    };
  }
  res.json(out);
}));

r.post('/notifications/read', ah(async (req, res) => {
  run('UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL', now(), req.user.id);
  res.json({ ok: true });
}));

r.put('/locale', ah(async (req, res) => {
  const { locale } = validate(req.body, { locale: { type: 'string', required: true, enum: ['pt', 'en', 'fr'] } });
  run('UPDATE users SET locale = ? WHERE id = ?', locale, req.user.id);
  res.json({ ok: true });
}));

/* Consents ---------------------------------------------------------------- */
r.get('/consents', ah(async (req, res) => {
  const history = all('SELECT kind, granted, version, created_at FROM consents WHERE user_id = ? ORDER BY id DESC', req.user.id);
  const current = {};
  for (const c of history) if (!(c.kind in current)) current[c.kind] = !!c.granted;
  res.json({ current, history });
}));

r.put('/consents', ah(async (req, res) => {
  const b = validate(req.body, { marketing: { type: 'boolean' }, cv_sending: { type: 'boolean' } });
  for (const [kind, granted] of Object.entries(b)) {
    run('INSERT INTO consents (user_id, kind, granted, version, ip) VALUES (?,?,?,?,?)', req.user.id, kind, granted ? 1 : 0, POLICY_VERSION, req.ip);
    if (kind === 'cv_sending' && !granted) run('UPDATE sending_prefs SET enabled = 0 WHERE user_id = ?', req.user.id);
    audit(req, `consent.${kind}.${granted ? 'granted' : 'withdrawn'}`, 'user', req.user.id);
  }
  res.json({ ok: true });
}));

/* Right of access / portability (GDPR art. 15 & 20, LGPD art. 18) */
r.get('/export', ah(async (req, res) => {
  const id = req.user.id;
  const pick = (sql) => all(sql, id);
  const data = {
    exportedAt: now(),
    account: one('SELECT id, email, role, name, locale, email_verified_at, totp_enabled, created_at FROM users WHERE id = ?', id),
    profile: req.user.role === 'professional' ? loadFullProfile(id) : null,
    company: one('SELECT * FROM companies WHERE owner_user_id = ?', id) || null,
    consents: pick('SELECT kind, granted, version, created_at FROM consents WHERE user_id = ?'),
    sendingPreferences: one('SELECT * FROM sending_prefs WHERE user_id = ?', id) || null,
    sends: pick('SELECT s.id, s.status, s.channel, s.score, s.sent_at, s.viewed_at, c.name company FROM sends s JOIN companies c ON c.id = s.company_id WHERE s.user_id = ?'),
    cvs: pick('SELECT id, language, template, created_at FROM cvs WHERE user_id = ?'),
    learning: { progress: pick('SELECT * FROM lesson_progress WHERE user_id = ?'), certificates: pick('SELECT * FROM certificates WHERE user_id = ?'), activity: pick('SELECT * FROM activity WHERE user_id = ?') },
    bookmarks: pick('SELECT material_id, created_at FROM bookmarks WHERE user_id = ?'),
    notifications: pick('SELECT type, payload, created_at FROM notifications WHERE user_id = ?'),
    auditTrail: pick('SELECT action, entity, created_at FROM audit_log WHERE actor_id = ?'),
  };
  audit(req, 'privacy.export', 'user', id);
  res.set('Content-Disposition', `attachment; filename="orbe-data-${id.slice(0, 8)}.json"`).json(data);
}));

/* Right to erasure (GDPR art. 17, LGPD art. 18 VI) */
r.post('/delete', ah(async (req, res) => {
  const u = one('SELECT * FROM users WHERE id = ?', req.user.id);
  if (!(await verifyPassword(String(req.body?.password || ''), u.password_hash))) throw bad('invalid_credentials');
  const keys = [
    ...all('SELECT image_key k FROM portfolio_items WHERE user_id = ? UNION ALL SELECT thumb_key FROM portfolio_items WHERE user_id = ?', u.id, u.id),
    ...all('SELECT storage_key k FROM files WHERE owner_id = ?', u.id),
    ...all('SELECT pdf_key k FROM cvs WHERE user_id = ? AND pdf_key IS NOT NULL', u.id),
  ].map((x) => x.k);
  tx(() => {
    for (const t of ['profiles', 'experiences', 'certifications', 'profile_languages', 'documents', 'portfolio_items', 'cvs', 'sending_prefs', 'lesson_progress', 'flashcards', 'recordings', 'activity', 'certificates', 'bookmarks', 'notifications', 'sessions', 'tokens', 'subscriptions']) {
      run(`DELETE FROM ${t} WHERE user_id = ?`, u.id);
    }
    run('DELETE FROM files WHERE owner_id = ?', u.id);
    // Sends are kept as anonymised statistics; their share links are revoked.
    run("UPDATE sends SET share_expires_at = ?, reasons = '[]' WHERE user_id = ?", now(), u.id);
    if (u.role === 'company') run('UPDATE companies SET owner_user_id = NULL, registered = 0 WHERE owner_user_id = ?', u.id);
    run(`UPDATE users SET email = ?, name = 'Deleted user', password_hash = '!', totp_secret = NULL, totp_enabled = 0, deleted_at = ? WHERE id = ?`, `deleted+${u.id}@invalid`, now(), u.id);
  });
  await Promise.all(keys.map((k) => storage.del(k)));
  audit(req, 'privacy.account_deleted', 'user', u.id);
  res.clearCookie('orbe_sid', { path: '/' }).json({ ok: true });
}));

export default r;

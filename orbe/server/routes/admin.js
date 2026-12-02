import { Router } from 'express';
import { all, one, run } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, bad, notFound, now, validate } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { queueStats, enqueue } from '../jobs/queue.js';
import { loadContent } from '../services/learning.js';

/** Administration: users & roles, languages, system settings, analytics, audit, jobs. */
const r = Router();
r.use(requireAuth('admin'));

r.get('/analytics', ah(async (req, res) => {
  const count = (sql, ...p) => one(sql, ...p).n;
  const since = (d) => new Date(Date.now() - d * 864e5).toISOString();
  const weekly = (table, col = 'created_at', where = '') =>
    all(`SELECT strftime('%Y-%W', ${col}) week, COUNT(*) n FROM ${table} WHERE ${col} > ? ${where} GROUP BY week ORDER BY week`, since(84));
  res.json({
    totals: {
      professionals: count("SELECT COUNT(*) n FROM users WHERE role = 'professional' AND deleted_at IS NULL"),
      companies: count('SELECT COUNT(*) n FROM companies WHERE registered = 1'),
      prospects: count('SELECT COUNT(*) n FROM companies WHERE registered = 0'),
      lessonsCompleted: count('SELECT COUNT(*) n FROM lesson_progress'),
      certificates: count('SELECT COUNT(*) n FROM certificates'),
      cvsGenerated: count("SELECT COUNT(*) n FROM cvs WHERE status = 'ready'"),
      sends: count("SELECT COUNT(*) n FROM sends WHERE status != 'failed'"),
      viewed: count('SELECT COUNT(*) n FROM sends WHERE viewed_at IS NOT NULL'),
      responses: count("SELECT COUNT(*) n FROM sends WHERE status IN ('interested','interview','hired','declined')"),
      positive: count("SELECT COUNT(*) n FROM sends WHERE status IN ('interested','interview','hired')"),
      placements: count('SELECT COUNT(*) n FROM placements'),
      downloads: count('SELECT COALESCE(SUM(downloads),0) n FROM materials'),
    },
    weekly: {
      registrations: weekly('users', 'created_at', "AND role = 'professional'"),
      lessons: weekly('lesson_progress', 'completed_at'),
      cvs: weekly('cvs'),
      sends: weekly('sends'),
      placements: weekly('placements'),
    },
    funnel: ['sent', 'viewed', 'interested', 'interview', 'hired'].map((s) => ({ stage: s, n: count('SELECT COUNT(*) n FROM sends WHERE status = ?', s) })),
    byTrade: all("SELECT trade, COUNT(*) n FROM profiles WHERE trade IS NOT NULL GROUP BY trade ORDER BY n DESC"),
    topMaterials: all('SELECT slug, title, downloads FROM materials ORDER BY downloads DESC LIMIT 5'),
    queue: queueStats(),
  });
}));

r.get('/users', ah(async (req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const role = req.query.role;
  res.json({
    users: all(`SELECT id, email, name, role, locale, email_verified_at, totp_enabled, created_at, deleted_at, locked_until FROM users
      WHERE (email LIKE ? OR name LIKE ?) ${role ? 'AND role = ?' : ''} ORDER BY created_at DESC LIMIT 200`, q, q, ...(role ? [role] : [])),
  });
}));

r.patch('/users/:id', ah(async (req, res) => {
  const b = validate(req.body, { role: { type: 'string', enum: ['professional', 'company', 'hr', 'admin'] }, disabled: { type: 'boolean' }, plan: { type: 'string', enum: ['free', 'premium'] } });
  const u = one('SELECT * FROM users WHERE id = ?', req.params.id);
  if (!u) throw notFound();
  if (u.id === req.user.id && (b.role && b.role !== 'admin')) throw bad('cannot_demote_self');
  if (b.role) run('UPDATE users SET role = ? WHERE id = ?', b.role, u.id);
  if ('disabled' in b) {
    run('UPDATE users SET locked_until = ? WHERE id = ?', b.disabled ? '9999-12-31T00:00:00Z' : null, u.id);
    if (b.disabled) run('DELETE FROM sessions WHERE user_id = ?', u.id);
  }
  if (b.plan) run('INSERT INTO subscriptions (user_id, plan, updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET plan = excluded.plan, updated_at = excluded.updated_at', u.id, b.plan, now());
  audit(req, 'admin.user_update', 'user', u.id, b);
  res.json({ ok: true });
}));

r.get('/languages', ah(async (req, res) => {
  res.json({ languages: all('SELECT l.*, (SELECT COUNT(*) FROM lessons WHERE language = l.code) lessons FROM learn_languages l') });
}));
r.patch('/languages/:code', ah(async (req, res) => {
  const { enabled } = validate(req.body, { enabled: { type: 'boolean', required: true } });
  run('UPDATE learn_languages SET enabled = ? WHERE code = ?', enabled ? 1 : 0, req.params.code);
  audit(req, 'admin.language_toggle', 'language', req.params.code, { enabled });
  res.json({ ok: true });
}));
r.post('/languages/reload', ah(async (req, res) => {
  res.json({ loaded: loadContent() });
}));

r.get('/audit', ah(async (req, res) => {
  res.json({ entries: all('SELECT a.*, u.email actor FROM audit_log a LEFT JOIN users u ON u.id = a.actor_id ORDER BY a.id DESC LIMIT 200') });
}));

r.get('/settings', ah(async (req, res) => {
  res.json({ settings: all("SELECT key, value FROM settings WHERE key != 'app_secret'") });
}));
r.put('/settings/:key', ah(async (req, res) => {
  if (req.params.key === 'app_secret') throw bad('forbidden_key');
  const { value } = validate(req.body, { value: { type: 'string', required: true, max: 2000 } });
  run('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', req.params.key, value);
  audit(req, 'admin.setting', 'setting', req.params.key);
  res.json({ ok: true });
}));

r.post('/jobs/:type', ah(async (req, res) => {
  if (!['sending.run', 'certs.expiry'].includes(req.params.type)) throw bad('unknown_job');
  res.json({ id: enqueue(req.params.type, {}, { maxAttempts: 1 }) });
}));

/** Development mail viewer data (the outbox). */
r.get('/outbox', ah(async (req, res) => {
  res.json({ messages: all('SELECT id, to_email, subject, category, status, created_at FROM email_outbox ORDER BY created_at DESC LIMIT 100') });
}));
r.get('/outbox/:id', ah(async (req, res) => {
  const m = one('SELECT * FROM email_outbox WHERE id = ?', req.params.id);
  if (!m) throw notFound();
  res.type('html').send(m.html);
}));

export default r;

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { one, run } from '../db.js';
import { ah, notFound, now, sha256, validate, HttpError } from '../lib/util.js';
import { unsign } from '../lib/secret.js';
import { notify } from '../services/notify.js';
import { buildCvData, renderCvHtml } from '../services/cv.js';
import { loadFullProfile } from '../services/profile.js';
import { storage } from '../services/storage.js';

/**
 * Public endpoints reached from emails: the secure profile link a company receives
 * (/p/:token), its response buttons, and one-click unsubscribe. Tokens are random,
 * stored hashed, scoped to one send and expire after 30 days.
 */
const r = Router();
r.use(rateLimit({ windowMs: 60_000, limit: config.isTest ? 1000 : 60, standardHeaders: 'draft-7', legacyHeaders: false }));

function loadShare(token) {
  const s = one('SELECT * FROM sends WHERE share_token = ?', sha256(token || ''));
  if (!s) throw notFound('link_invalid');
  if (s.share_expires_at < now()) throw new HttpError(410, 'link_expired');
  return s;
}

r.get('/share/:token', ah(async (req, res) => {
  const s = loadShare(req.params.token);
  if (!s.viewed_at) {
    run("UPDATE sends SET viewed_at = ?, status = CASE WHEN status = 'sent' THEN 'viewed' ELSE status END, updated_at = ? WHERE id = ?", now(), now(), s.id);
    const company = one('SELECT name FROM companies WHERE id = ?', s.company_id);
    notify(s.user_id, 'cv_viewed', { sendId: s.id, company: company.name });
  }
  const full = loadFullProfile(s.user_id);
  if (!full) throw notFound('link_invalid');
  const cv = one('SELECT language, data FROM cvs WHERE id = ?', s.cv_id);
  const vacancy = s.vacancy_id ? one('SELECT * FROM vacancies WHERE id = ?', s.vacancy_id) : null;
  const company = one('SELECT * FROM companies WHERE id = ?', s.company_id);
  const data = buildCvData(full, { language: cv?.language || 'en', vacancy, company });
  const status = one('SELECT status FROM sends WHERE id = ?', s.id).status;
  res.json({
    status,
    company: company.name,
    vacancy: vacancy?.title || null,
    score: s.score,
    cv: { ...data, labels: undefined, email: undefined, phone: undefined },
    contact: ['interested', 'interview', 'hired'].includes(status) ? { email: full.user.email, phone: full.profile.phone } : null,
    portfolio: full.portfolio.filter((p) => p.visibility === 'companies').map((p) => ({ id: p.id, title: p.title, description: p.description, material: p.material, size: p.size, location: p.location, work_date: p.work_date, width: p.width, height: p.height })),
    expires: s.share_expires_at,
  });
}));

r.get('/share/:token/cv.html', ah(async (req, res) => {
  const s = loadShare(req.params.token);
  const full = loadFullProfile(s.user_id);
  const cv = one('SELECT language, template FROM cvs WHERE id = ?', s.cv_id);
  const vacancy = s.vacancy_id ? one('SELECT * FROM vacancies WHERE id = ?', s.vacancy_id) : null;
  const company = one('SELECT * FROM companies WHERE id = ?', s.company_id);
  const data = buildCvData(full, { language: cv?.language || 'en', vacancy, company });
  res.set('Content-Security-Policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'");
  res.type('html').send(renderCvHtml(data, cv?.template || 'atelier', { photoUrl: (p) => `/api/public/share/${req.params.token}/photo/${p.id}` }));
}));

r.get('/share/:token/cv.pdf', ah(async (req, res) => {
  const s = loadShare(req.params.token);
  const cv = one('SELECT pdf_key FROM cvs WHERE id = ?', s.cv_id);
  if (!cv?.pdf_key) throw notFound();
  res.type('application/pdf').set('Content-Disposition', 'inline; filename="ORBE-CV.pdf"');
  storage.stream(cv.pdf_key).pipe(res);
}));

r.get('/share/:token/photo/:id', ah(async (req, res) => {
  const s = loadShare(req.params.token);
  const p = one("SELECT * FROM portfolio_items WHERE id = ? AND user_id = ? AND visibility = 'companies'", req.params.id, s.user_id);
  if (!p) throw notFound();
  res.type('image/webp').set('Cache-Control', 'private, max-age=3600');
  storage.stream(req.query.size === 'full' ? p.image_key : p.thumb_key).pipe(res);
}));

r.post('/share/:token/respond', ah(async (req, res) => {
  const s = loadShare(req.params.token);
  const { action, message } = validate(req.body, { action: { type: 'string', required: true, enum: ['interested', 'interview', 'declined'] }, message: { type: 'string', max: 1000 } });
  run('UPDATE sends SET status = ?, updated_at = ? WHERE id = ?', action, now(), s.id);
  const company = one('SELECT * FROM companies WHERE id = ?', s.company_id);
  notify(s.user_id, `company_${action}`, { sendId: s.id, company: company.name, message: message || null });
  if (action !== 'declined' && ['new', 'contacted'].includes(company.crm_status)) {
    run('UPDATE companies SET crm_status = ? WHERE id = ?', action === 'interview' ? 'interview' : 'interested', company.id);
  }
  run('INSERT INTO audit_log (action, entity, entity_id, meta, ip) VALUES (?,?,?,?,?)', `send.company_${action}`, 'send', s.id, '{}', req.ip);
  res.json({ ok: true, status: action });
}));

/* One-click unsubscribe (RFC 8058): GET shows confirmation in the app, POST applies. */
const unsub = ah(async (req, res) => {
  const v = unsign(decodeURIComponent(req.params.token));
  if (!v?.startsWith('unsub:')) throw notFound('link_invalid');
  const email = v.slice(6);
  run('INSERT OR IGNORE INTO suppressions (email, reason) VALUES (?, ?)', email, 'unsubscribe');
  run('INSERT INTO audit_log (action, entity, meta, ip) VALUES (?,?,?,?)', 'email.unsubscribe', 'email', JSON.stringify({ email }), req.ip);
  if (req.method === 'GET') return res.redirect(`${config.appUrl}/app/anulado`);
  res.json({ ok: true });
});
r.get('/unsubscribe/:token', unsub);
r.post('/unsubscribe/:token', unsub);

export default r;

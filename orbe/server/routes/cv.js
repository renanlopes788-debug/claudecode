import { Router } from 'express';
import { all, one, run } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, notFound, parseJson, uid, validate } from '../lib/util.js';
import { CV_LANGS, CV_TEMPLATES } from '../lib/cv-i18n.js';
import { enqueue } from '../jobs/queue.js';
import { buildCvData, renderCvHtml } from '../services/cv.js';
import { loadFullProfile } from '../services/profile.js';
import { storage } from '../services/storage.js';

const r = Router();
r.use(requireAuth('professional'));

const opts = (q) => validate(q, {
  language: { type: 'string', enum: CV_LANGS },
  template: { type: 'string', enum: CV_TEMPLATES },
  vacancyId: { type: 'string', max: 64 },
});

/** Live web version of the CV (rendered on demand, never stored). */
r.get('/preview', ah(async (req, res) => {
  const o = opts(req.query);
  const vacancy = o.vacancyId ? one("SELECT * FROM vacancies WHERE id = ? AND status = 'open'", o.vacancyId) : null;
  const company = vacancy ? one('SELECT * FROM companies WHERE id = ?', vacancy.company_id) : null;
  const data = buildCvData(loadFullProfile(req.user.id), { language: o.language || 'en', vacancy, company });
  res.set('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; font-src 'self'");
  res.type('html').send(renderCvHtml(data, o.template || 'atelier', { photoUrl: (p) => `/api/files/portfolio/${p.id}/thumb` }));
}));

r.get('/', ah(async (req, res) => {
  const rows = all(`SELECT c.id, c.language, c.template, c.status, c.created_at, c.vacancy_id, v.title vacancy_title, co.name company_name
    FROM cvs c LEFT JOIN vacancies v ON v.id = c.vacancy_id LEFT JOIN companies co ON co.id = v.company_id
    WHERE c.user_id = ? ORDER BY c.created_at DESC LIMIT 50`, req.user.id);
  res.json({ cvs: rows });
}));

/** Generate a PDF in the background (job queue). Poll GET /:id for status. */
r.post('/', ah(async (req, res) => {
  const o = opts(req.body);
  const id = uid();
  run('INSERT INTO cvs (id, user_id, language, template, vacancy_id, data) VALUES (?,?,?,?,?,?)', id, req.user.id, o.language || 'en', o.template || 'atelier', o.vacancyId || null, '{}');
  enqueue('cv.generate', { cvId: id });
  res.status(202).json({ id, status: 'pending' });
}));

r.get('/:id', ah(async (req, res) => {
  const cv = one('SELECT id, language, template, status, created_at, vacancy_id, data FROM cvs WHERE id = ? AND user_id = ?', req.params.id, req.user.id);
  if (!cv) throw notFound();
  res.json({ ...cv, data: parseJson(cv.data, {}) });
}));

r.get('/:id/pdf', ah(async (req, res) => {
  const cv = one('SELECT * FROM cvs WHERE id = ? AND user_id = ?', req.params.id, req.user.id);
  if (!cv?.pdf_key) throw notFound();
  const name = `CV-${req.user.name.replace(/[^\p{L}\p{N}]+/gu, '-')}-${cv.language.toUpperCase()}.pdf`;
  res.type('application/pdf').set('Content-Disposition', `attachment; filename="${encodeURIComponent(name)}"`);
  storage.stream(cv.pdf_key).pipe(res);
}));

export default r;

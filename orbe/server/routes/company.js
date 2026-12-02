import { Router } from 'express';
import { all, one, run } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, forbidden, notFound, now, parseJson, uid, validate } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { TRADES, PROCESSES, POSITIONS, STANDARDS, MATERIALS, LEVELS } from '../lib/domain.js';
import { notify } from '../services/notify.js';
import { loadFullProfile } from '../services/profile.js';
import { scoreMatch } from '../services/matching.js';

/** Company side: profile, vacancies, matches, received CVs. */
const r = Router();
r.use(requireAuth('company'));
r.use((req, _res, next) => {
  req.company = one('SELECT * FROM companies WHERE owner_user_id = ?', req.user.id);
  if (!req.company) return next(notFound('company_not_found'));
  next();
});

r.get('/', (req, res) => res.json({ company: req.company }));

r.put('/', ah(async (req, res) => {
  const b = validate(req.body, {
    name: { type: 'string', max: 160, min: 2 }, sector: { type: 'string', max: 80 }, country: { type: 'string', max: 60 },
    city: { type: 'string', max: 80 }, website: { type: 'string', max: 200, pattern: /^https?:\/\// }, description: { type: 'string', max: 2000 },
    contact_name: { type: 'string', max: 120 }, contact_email: { type: 'string', email: true },
  });
  const cols = Object.keys(b);
  if (cols.length) run(`UPDATE companies SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, ...cols.map((c) => b[c]), req.company.id);
  res.json({ company: one('SELECT * FROM companies WHERE id = ?', req.company.id) });
}));

const vacancySchema = {
  title: { type: 'string', required: true, max: 140 }, trade: { type: 'string', required: true, enum: TRADES },
  country: { type: 'string', max: 60 }, city: { type: 'string', max: 80 }, start_date: { type: 'date' }, duration: { type: 'string', max: 60 },
  headcount: { type: 'number', int: true, min: 1, max: 500 }, status: { type: 'string', enum: ['open', 'paused', 'closed'] },
  requirements: { type: 'object' },
};
function cleanReq(q = {}) {
  const v = validate(q, {
    certifications: { type: 'array', of: 'string', max: 20 }, processes: { type: 'array', of: 'string', enum: PROCESSES },
    positions: { type: 'array', of: 'string', enum: POSITIONS }, standards: { type: 'array', of: 'string', enum: STANDARDS },
    materials: { type: 'array', of: 'string', enum: MATERIALS }, minYears: { type: 'number', int: true, min: 0, max: 40 },
  });
  v.languages = (Array.isArray(q.languages) ? q.languages : []).slice(0, 5).map((l) => validate(l, { language: { type: 'string', required: true, pattern: /^[a-z]{2}$/ }, level: { type: 'string', required: true, enum: LEVELS } }));
  return v;
}

r.get('/vacancies', ah(async (req, res) => {
  const rows = all(`SELECT v.*, (SELECT COUNT(*) FROM sends s WHERE s.vacancy_id = v.id) received FROM vacancies v WHERE company_id = ? ORDER BY created_at DESC`, req.company.id);
  res.json({ vacancies: rows.map((v) => ({ ...v, requirements: parseJson(v.requirements, {}) })) });
}));

r.post('/vacancies', ah(async (req, res) => {
  const b = validate(req.body, vacancySchema);
  const id = uid();
  run('INSERT INTO vacancies (id, company_id, title, trade, country, city, start_date, duration, headcount, requirements, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    id, req.company.id, b.title, b.trade, b.country ?? null, b.city ?? null, b.start_date ?? null, b.duration ?? null, b.headcount ?? 1, JSON.stringify(cleanReq(b.requirements)), b.status || 'open');
  audit(req, 'vacancy.create', 'vacancy', id);
  res.status(201).json({ id });
}));

r.put('/vacancies/:id', ah(async (req, res) => {
  const b = validate(req.body, vacancySchema);
  const x = run('UPDATE vacancies SET title=?, trade=?, country=?, city=?, start_date=?, duration=?, headcount=?, requirements=?, status=? WHERE id=? AND company_id=?',
    b.title, b.trade, b.country ?? null, b.city ?? null, b.start_date ?? null, b.duration ?? null, b.headcount ?? 1, JSON.stringify(cleanReq(b.requirements)), b.status || 'open', req.params.id, req.company.id);
  if (!x.changes) throw notFound();
  res.json({ ok: true });
}));

r.delete('/vacancies/:id', ah(async (req, res) => {
  run("UPDATE vacancies SET status = 'closed' WHERE id = ? AND company_id = ?", req.params.id, req.company.id);
  res.json({ ok: true });
}));

/** Ranked professionals for a vacancy — only those who opted in to be presented to companies. */
r.get('/vacancies/:id/matches', ah(async (req, res) => {
  const v = one('SELECT * FROM vacancies WHERE id = ? AND company_id = ?', req.params.id, req.company.id);
  if (!v) throw notFound();
  const pros = all(`SELECT u.id FROM users u JOIN sending_prefs p ON p.user_id = u.id WHERE u.role = 'professional' AND u.deleted_at IS NULL AND p.enabled = 1`);
  const list = pros
    .map(({ id }) => {
      const full = loadFullProfile(id);
      const m = scoreMatch(full, v);
      return m.eligible && m.score >= 40 ? {
        userId: id, name: full.user.name, trade: full.profile.trade, headline: full.profile.headline, city: full.profile.city, country: full.profile.country,
        years: full.profile.years_experience, availability: full.profile.availability, score: m.score, reasons: m.reasons,
        photos: full.portfolio.filter((p) => p.visibility === 'companies').slice(0, 3).map((p) => p.id),
      } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
  res.json({ matches: list });
}));

r.get('/received', ah(async (req, res) => {
  const rows = all(`SELECT s.id, s.status, s.score, s.sent_at, s.viewed_at, s.user_id, s.cv_id, u.name, p.trade, p.city, p.country, p.years_experience, v.title vacancy
    FROM sends s JOIN users u ON u.id = s.user_id LEFT JOIN profiles p ON p.user_id = s.user_id LEFT JOIN vacancies v ON v.id = s.vacancy_id
    WHERE s.company_id = ? AND u.deleted_at IS NULL ORDER BY s.created_at DESC`, req.company.id);
  res.json({ received: rows });
}));

r.post('/received/:id/status', ah(async (req, res) => {
  const { status, message } = validate(req.body, { status: { type: 'string', required: true, enum: ['viewed', 'interested', 'interview', 'declined'] }, message: { type: 'string', max: 1000 } });
  const s = one('SELECT * FROM sends WHERE id = ? AND company_id = ?', req.params.id, req.company.id);
  if (!s) throw notFound();
  run('UPDATE sends SET status = ?, updated_at = ?, viewed_at = COALESCE(viewed_at, ?) WHERE id = ?', status, now(), now(), s.id);
  if (status !== 'viewed') notify(s.user_id, `company_${status}`, { sendId: s.id, company: req.company.name, message: message || null });
  else if (!s.viewed_at) notify(s.user_id, 'cv_viewed', { sendId: s.id, company: req.company.name });
  for (const hr of all("SELECT id FROM users WHERE role = 'hr' AND deleted_at IS NULL")) if (status === 'interview') notify(hr.id, 'interview_requested', { sendId: s.id, company: req.company.name });
  audit(req, `send.company_${status}`, 'send', s.id);
  res.json({ ok: true });
}));

/** Profile of a professional — only if they were sent to this company or are discoverable. */
r.get('/professionals/:userId', ah(async (req, res) => {
  const ok = one(`SELECT 1 FROM sends WHERE user_id = ? AND company_id = ? UNION SELECT 1 FROM sending_prefs WHERE user_id = ? AND enabled = 1`, req.params.userId, req.company.id, req.params.userId);
  if (!ok) throw forbidden();
  const full = loadFullProfile(req.params.userId);
  if (!full) throw notFound();
  const send = one("SELECT status FROM sends WHERE user_id = ? AND company_id = ? ORDER BY created_at DESC LIMIT 1", req.params.userId, req.company.id);
  const contact = send && ['interested', 'interview', 'hired'].includes(send.status);
  res.json({
    name: full.user.name,
    profile: { ...full.profile, phone: contact ? full.profile.phone : null, salary_expectation: undefined, public_slug: undefined },
    email: contact ? full.user.email : null,
    experiences: full.experiences, certifications: full.certifications, languages: full.languages,
    portfolio: full.portfolio.filter((p) => p.visibility === 'companies'),
    sendStatus: send?.status || null,
  });
}));

export default r;

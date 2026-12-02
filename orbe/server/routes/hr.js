import { Router } from 'express';
import { all, one, run } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, bad, notFound, now, parseJson, uid, validate } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { layout, sendMail } from '../services/mailer.js';
import { notify } from '../services/notify.js';
import { hasConsent, sendCv, unsubscribeUrl } from '../services/sending.js';
import { loadFullProfile, completeness } from '../services/profile.js';
import { scoreMatch } from '../services/matching.js';

/** ORBE HR team: CRM of companies, pipeline, notes, tasks, outreach, sends and placements. */
const r = Router();
r.use(requireAuth('hr', 'admin'));
const STAGES = ['new', 'contacted', 'interested', 'interview', 'hired', 'lost'];

r.get('/overview', ah(async (req, res) => {
  res.json({
    pipeline: Object.fromEntries(STAGES.map((s) => [s, one('SELECT COUNT(*) n FROM companies WHERE crm_status = ?', s).n])),
    tasksDue: all(`SELECT t.*, c.name company FROM crm_tasks t JOIN companies c ON c.id = t.company_id
                   WHERE t.done_at IS NULL AND (t.assignee_id = ? OR t.assignee_id IS NULL) ORDER BY COALESCE(t.due_at, '9999') LIMIT 20`, req.user.id),
    recentSends: all(`SELECT s.id, s.status, s.channel, s.score, s.created_at, u.name professional, c.name company, v.title vacancy
                      FROM sends s JOIN users u ON u.id = s.user_id JOIN companies c ON c.id = s.company_id LEFT JOIN vacancies v ON v.id = s.vacancy_id
                      ORDER BY s.created_at DESC LIMIT 15`),
    interviews: all(`SELECT s.id, s.updated_at, u.name professional, c.name company FROM sends s JOIN users u ON u.id = s.user_id JOIN companies c ON c.id = s.company_id
                     WHERE s.status = 'interview' ORDER BY s.updated_at DESC LIMIT 10`),
  });
}));

r.get('/companies', ah(async (req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const rows = all(`SELECT c.*, u.name hr_owner,
      (SELECT COUNT(*) FROM vacancies v WHERE v.company_id = c.id AND v.status = 'open') open_vacancies,
      (SELECT COUNT(*) FROM sends s WHERE s.company_id = c.id) sends,
      (SELECT MAX(created_at) FROM crm_notes n WHERE n.company_id = c.id) last_note
    FROM companies c LEFT JOIN users u ON u.id = c.hr_owner_id WHERE c.name LIKE ? ORDER BY c.name`, q);
  res.json({ companies: rows, stages: STAGES });
}));

r.post('/companies', ah(async (req, res) => {
  const b = validate(req.body, {
    name: { type: 'string', required: true, max: 160 }, sector: { type: 'string', max: 80 }, country: { type: 'string', max: 60 },
    city: { type: 'string', max: 80 }, website: { type: 'string', max: 200 }, contact_name: { type: 'string', max: 120 }, contact_email: { type: 'string', email: true },
  });
  const id = uid();
  // Companies added by HR are prospects (registered = 0): no automated sending until they register.
  run('INSERT INTO companies (id, name, sector, country, city, website, contact_name, contact_email, registered, hr_owner_id) VALUES (?,?,?,?,?,?,?,?,0,?)',
    id, b.name, b.sector ?? null, b.country ?? null, b.city ?? null, b.website ?? null, b.contact_name ?? null, b.contact_email ?? null, req.user.id);
  audit(req, 'crm.company_create', 'company', id);
  res.status(201).json({ id });
}));

r.get('/companies/:id', ah(async (req, res) => {
  const c = one('SELECT * FROM companies WHERE id = ?', req.params.id);
  if (!c) throw notFound();
  res.json({
    company: c,
    vacancies: all('SELECT * FROM vacancies WHERE company_id = ? ORDER BY created_at DESC', c.id).map((v) => ({ ...v, requirements: parseJson(v.requirements, {}) })),
    notes: all('SELECT n.*, u.name author FROM crm_notes n LEFT JOIN users u ON u.id = n.author_id WHERE company_id = ? ORDER BY created_at DESC', c.id),
    tasks: all('SELECT t.*, u.name assignee FROM crm_tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE company_id = ? ORDER BY done_at IS NOT NULL, due_at', c.id),
    sends: all(`SELECT s.id, s.status, s.channel, s.score, s.created_at, s.viewed_at, u.name professional, s.user_id, v.title vacancy
                FROM sends s JOIN users u ON u.id = s.user_id LEFT JOIN vacancies v ON v.id = s.vacancy_id WHERE s.company_id = ? ORDER BY s.created_at DESC`, c.id),
    placements: all('SELECT pl.*, u.name professional FROM placements pl JOIN users u ON u.id = pl.user_id WHERE company_id = ?', c.id),
    staff: all("SELECT id, name FROM users WHERE role IN ('hr','admin') AND deleted_at IS NULL"),
  });
}));

r.patch('/companies/:id', ah(async (req, res) => {
  const b = validate(req.body, { crm_status: { type: 'string', enum: STAGES }, hr_owner_id: { type: 'string', max: 64 }, contact_email: { type: 'string', email: true }, contact_name: { type: 'string', max: 120 } });
  const cols = Object.keys(b);
  if (!cols.length) return res.json({ ok: true });
  const x = run(`UPDATE companies SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, ...cols.map((c) => b[c]), req.params.id);
  if (!x.changes) throw notFound();
  audit(req, 'crm.company_update', 'company', req.params.id, b);
  res.json({ ok: true });
}));

r.post('/companies/:id/notes', ah(async (req, res) => {
  const { body } = validate(req.body, { body: { type: 'string', required: true, max: 4000 } });
  run('INSERT INTO crm_notes (id, company_id, author_id, body) VALUES (?,?,?,?)', uid(), req.params.id, req.user.id, body);
  res.status(201).json({ ok: true });
}));

r.post('/companies/:id/tasks', ah(async (req, res) => {
  const b = validate(req.body, { title: { type: 'string', required: true, max: 200 }, due_at: { type: 'date' }, assignee_id: { type: 'string', max: 64 } });
  run('INSERT INTO crm_tasks (id, company_id, assignee_id, title, due_at) VALUES (?,?,?,?,?)', uid(), req.params.id, b.assignee_id || req.user.id, b.title, b.due_at ?? null);
  res.status(201).json({ ok: true });
}));

r.patch('/tasks/:id', ah(async (req, res) => {
  const { done } = validate(req.body, { done: { type: 'boolean', required: true } });
  run('UPDATE crm_tasks SET done_at = ? WHERE id = ?', done ? now() : null, req.params.id);
  res.json({ ok: true });
}));

/* Outreach templates & sending (with merge fields) */
r.get('/templates', (req, res) => res.json({ templates: all('SELECT * FROM outreach_templates ORDER BY name') }));
r.post('/templates', ah(async (req, res) => {
  const b = validate(req.body, { name: { type: 'string', required: true, max: 120 }, locale: { type: 'string', enum: ['pt', 'en', 'fr'] }, subject: { type: 'string', required: true, max: 200 }, body: { type: 'string', required: true, max: 6000 } });
  const id = uid();
  run('INSERT INTO outreach_templates (id, name, locale, subject, body) VALUES (?,?,?,?,?)', id, b.name, b.locale || 'en', b.subject, b.body);
  res.status(201).json({ id });
}));

const merge = (s, vars) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '');

r.post('/companies/:id/outreach', ah(async (req, res) => {
  const { templateId } = validate(req.body, { templateId: { type: 'string', required: true, max: 64 } });
  const c = one('SELECT * FROM companies WHERE id = ?', req.params.id);
  const t = one('SELECT * FROM outreach_templates WHERE id = ?', templateId);
  if (!c || !t) throw notFound();
  if (!c.contact_email) throw bad('no_contact_email');
  const vars = { company: c.name, contact: c.contact_name || '', sender: req.user.name };
  const unsub = unsubscribeUrl(c.contact_email);
  const m = sendMail({ to: c.contact_email, category: 'outreach', unsubscribeUrl: unsub, subject: merge(t.subject, vars), ...layout({ heading: merge(t.subject, vars), paragraphs: merge(t.body, vars).split(/\n{2,}/), unsubscribeUrl: unsub }) });
  run('INSERT INTO crm_notes (id, company_id, author_id, body) VALUES (?,?,?,?)', uid(), c.id, req.user.id, `✉ Outreach "${t.name}" ${m.suppressed ? '— suppressed (unsubscribed)' : 'sent'}`);
  if (!m.suppressed && c.crm_status === 'new') run("UPDATE companies SET crm_status = 'contacted' WHERE id = ?", c.id);
  audit(req, 'crm.outreach', 'company', c.id, { templateId, suppressed: m.suppressed });
  res.json({ ok: true, suppressed: m.suppressed });
}));

/* Professionals: search and send on their behalf (only with their sending consent) */
r.get('/professionals', ah(async (req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const rows = all(`SELECT u.id, u.name, u.email, p.trade, p.city, p.country, p.availability, p.years_experience, sp.enabled sending
    FROM users u JOIN profiles p ON p.user_id = u.id LEFT JOIN sending_prefs sp ON sp.user_id = u.id
    WHERE u.role = 'professional' AND u.deleted_at IS NULL AND (u.name LIKE ? OR p.trade LIKE ? OR p.city LIKE ?) ORDER BY u.name LIMIT 100`, q, q, q);
  res.json({ professionals: rows.map((p) => ({ ...p, completeness: completeness(loadFullProfile(p.id)).score, consent: hasConsent(p.id, 'cv_sending') })) });
}));

r.get('/professionals/:id', ah(async (req, res) => {
  const full = loadFullProfile(req.params.id);
  if (!full) throw notFound();
  const openVacancies = all("SELECT v.*, c.name company FROM vacancies v JOIN companies c ON c.id = v.company_id WHERE v.status = 'open'");
  res.json({
    ...full,
    completeness: completeness(full),
    consent: hasConsent(req.params.id, 'cv_sending'),
    sends: all('SELECT s.*, c.name company FROM sends s JOIN companies c ON c.id = s.company_id WHERE s.user_id = ? ORDER BY s.created_at DESC', req.params.id),
    matches: openVacancies.map((v) => ({ vacancy: { id: v.id, title: v.title, company: v.company, company_id: v.company_id }, ...scoreMatch(full, v) })).filter((m) => m.eligible).sort((a, b) => b.score - a.score).slice(0, 10),
  });
}));

r.post('/sends', ah(async (req, res) => {
  const b = validate(req.body, { userId: { type: 'string', required: true, max: 64 }, vacancyId: { type: 'string', max: 64 }, companyId: { type: 'string', required: true, max: 64 } });
  if (!hasConsent(b.userId, 'cv_sending')) throw bad('consent_required');
  const full = loadFullProfile(b.userId);
  const v = b.vacancyId ? one('SELECT * FROM vacancies WHERE id = ?', b.vacancyId) : null;
  const m = v ? scoreMatch(full, v) : { score: null, reasons: [] };
  const s = await sendCv({ userId: b.userId, vacancyId: b.vacancyId || null, companyId: b.companyId, channel: 'hr', score: m.score, reasons: m.reasons, actorId: req.user.id });
  res.status(201).json(s.status ? { id: s.id, status: s.status } : s);
}));

r.get('/sends', ah(async (req, res) => {
  const status = req.query.status;
  const rows = all(`SELECT s.id, s.status, s.channel, s.score, s.created_at, s.sent_at, s.viewed_at, s.updated_at, s.user_id, s.company_id,
      u.name professional, c.name company, v.title vacancy
    FROM sends s JOIN users u ON u.id = s.user_id JOIN companies c ON c.id = s.company_id LEFT JOIN vacancies v ON v.id = s.vacancy_id
    ${status ? 'WHERE s.status = ?' : ''} ORDER BY s.created_at DESC LIMIT 300`, ...(status ? [status] : []));
  res.json({ sends: rows });
}));

r.patch('/sends/:id', ah(async (req, res) => {
  const { status } = validate(req.body, { status: { type: 'string', required: true, enum: ['sent', 'viewed', 'interested', 'interview', 'hired', 'declined'] } });
  const s = one('SELECT * FROM sends WHERE id = ?', req.params.id);
  if (!s) throw notFound();
  run('UPDATE sends SET status = ?, updated_at = ? WHERE id = ?', status, now(), s.id);
  if (['interested', 'interview'].includes(status)) notify(s.user_id, `company_${status}`, { sendId: s.id, company: one('SELECT name FROM companies WHERE id = ?', s.company_id).name });
  audit(req, 'send.hr_status', 'send', s.id, { status });
  res.json({ ok: true });
}));

r.post('/placements', ah(async (req, res) => {
  const b = validate(req.body, { userId: { type: 'string', required: true }, companyId: { type: 'string', required: true }, vacancyId: { type: 'string' }, start_date: { type: 'date' }, sendId: { type: 'string' } });
  const id = uid();
  run('INSERT INTO placements (id, user_id, company_id, vacancy_id, start_date, created_by) VALUES (?,?,?,?,?,?)', id, b.userId, b.companyId, b.vacancyId ?? null, b.start_date ?? null, req.user.id);
  if (b.sendId) run("UPDATE sends SET status = 'hired', updated_at = ? WHERE id = ?", now(), b.sendId);
  run("UPDATE companies SET crm_status = 'hired' WHERE id = ?", b.companyId);
  notify(b.userId, 'placement', { company: one('SELECT name FROM companies WHERE id = ?', b.companyId)?.name });
  audit(req, 'placement.create', 'placement', id, b);
  res.status(201).json({ id });
}));

export default r;

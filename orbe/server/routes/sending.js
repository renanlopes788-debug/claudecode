import { Router } from 'express';
import { all, one, run } from '../db.js';
import { requireAuth, requireVerified } from '../lib/session.js';
import { addDays, ah, bad, notFound, now, parseJson, validate } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { CV_LANGS, CV_TEMPLATES } from '../lib/cv-i18n.js';
import { POLICY_VERSION } from './auth.js';
import { hasConsent, matchesForUser, sendCv } from '../services/sending.js';

/** Professional side: matches, sending preferences/consent, history of what was sent. */
const r = Router();
r.use(requireAuth('professional'));

r.get('/matches', ah(async (req, res) => {
  const list = matchesForUser(req.user.id, { minScore: 30 }).slice(0, 30).map((m) => ({
    score: m.score,
    reasons: m.reasons,
    vacancy: {
      id: m.vacancy.id, title: m.vacancy.title, trade: m.vacancy.trade, country: m.vacancy.country, city: m.vacancy.city,
      start_date: m.vacancy.start_date, duration: m.vacancy.duration, company: m.vacancy.company_name, company_id: m.vacancy.company_id, sector: m.vacancy.sector,
    },
    sent: !!one("SELECT 1 FROM sends WHERE user_id = ? AND company_id = ? AND status != 'failed'", req.user.id, m.vacancy.company_id),
  }));
  res.json({ matches: list });
}));

r.get('/prefs', ah(async (req, res) => {
  const p = one('SELECT * FROM sending_prefs WHERE user_id = ?', req.user.id);
  res.json({
    prefs: { ...p, enabled: !!p.enabled, paused: !!p.paused, sectors: parseJson(p.sectors, []), countries: parseJson(p.countries, []), blocked_companies: parseJson(p.blocked_companies, []) },
    consent: hasConsent(req.user.id, 'cv_sending'),
    sectors: all('SELECT DISTINCT sector FROM companies WHERE sector IS NOT NULL AND registered = 1 ORDER BY sector').map((x) => x.sector),
    companies: all('SELECT id, name, sector, country FROM companies WHERE registered = 1 ORDER BY name'),
  });
}));

r.put('/prefs', ah(async (req, res) => {
  const b = validate(req.body, {
    enabled: { type: 'boolean' }, paused: { type: 'boolean' },
    sectors: { type: 'array', of: 'string', max: 30 }, countries: { type: 'array', of: 'string', max: 40 },
    blocked_companies: { type: 'array', of: 'string', max: 200 },
    min_score: { type: 'number', int: true, min: 30, max: 100 }, max_per_week: { type: 'number', int: true, min: 1, max: 20 },
    cv_language: { type: 'string', enum: CV_LANGS }, cv_template: { type: 'string', enum: CV_TEMPLATES },
    consent: { type: 'boolean' },
  });
  if ('consent' in b) {
    run('INSERT INTO consents (user_id, kind, granted, version, ip) VALUES (?,?,?,?,?)', req.user.id, 'cv_sending', b.consent ? 1 : 0, POLICY_VERSION, req.ip);
    audit(req, b.consent ? 'consent.cv_sending.granted' : 'consent.cv_sending.withdrawn', 'user', req.user.id);
    if (!b.consent) b.enabled = false; // withdrawing consent stops sending immediately
    delete b.consent;
  }
  if (b.enabled && !hasConsent(req.user.id, 'cv_sending')) throw bad('consent_required');
  const cols = Object.keys(b);
  if (cols.length) {
    run(`UPDATE sending_prefs SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = ? WHERE user_id = ?`,
      ...cols.map((c) => (Array.isArray(b[c]) ? JSON.stringify(b[c]) : typeof b[c] === 'boolean' ? Number(b[c]) : b[c])), now(), req.user.id);
    audit(req, 'sending.prefs_updated', 'user', req.user.id, b);
  }
  res.json({ ok: true });
}));

/** Full transparency: exactly what was sent, to whom, when, and what happened. */
r.get('/history', ah(async (req, res) => {
  const rows = all(`SELECT s.id, s.status, s.channel, s.score, s.reasons, s.sent_at, s.viewed_at, s.updated_at, s.created_at, s.cv_id,
      c.name company, c.country company_country, v.title vacancy, cv.language cv_language, cv.template cv_template
    FROM sends s JOIN companies c ON c.id = s.company_id LEFT JOIN vacancies v ON v.id = s.vacancy_id LEFT JOIN cvs cv ON cv.id = s.cv_id
    WHERE s.user_id = ? ORDER BY s.created_at DESC`, req.user.id);
  res.json({ sends: rows.map((s) => ({ ...s, reasons: parseJson(s.reasons, []) })) });
}));

/** Manual send to one vacancy (requires the same consent). */
r.post('/send', requireVerified, ah(async (req, res) => {
  const { vacancyId } = validate(req.body, { vacancyId: { type: 'string', required: true, max: 64 } });
  if (!hasConsent(req.user.id, 'cv_sending')) throw bad('consent_required');
  const m = matchesForUser(req.user.id).find((x) => x.vacancy.id === vacancyId);
  if (!m) throw notFound('vacancy_not_found');
  if (one("SELECT 1 FROM sends WHERE user_id = ? AND company_id = ? AND status != 'failed' AND created_at > ?", req.user.id, m.vacancy.company_id, addDays(now(), -90))) throw bad('already_sent');
  const s = await sendCv({ userId: req.user.id, vacancyId, companyId: m.vacancy.company_id, channel: 'manual', score: m.score, reasons: m.reasons, actorId: req.user.id });
  res.status(201).json({ id: s.id, status: s.status });
}));

export default r;

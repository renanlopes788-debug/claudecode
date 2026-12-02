/**
 * ORBE in-browser demo backend.
 *
 * Used only by the static preview build (VITE_STATIC_PREVIEW=1), where there is no server:
 * it answers the same API routes as server/ with the same response shapes, on a data
 * snapshot exported from the real seed (src/demo/seed.json). Business rules are shared
 * with the server (matching, CV selection/rendering, completeness, exercises, SRS, email
 * layout). Data lives in this browser only (localStorage). Nothing is sent anywhere.
 *
 * NOT a security boundary: it exists so people can explore every role without a server.
 */
import SEED from './seed.json';
import glossary from '../../server/content/glossary.json';
import courseEn from '../../server/content/en/course.json';
import courseFr from '../../server/content/fr/course.json';
import { scoreMatch } from '../../server/services/matching.js';
import { buildCvData, renderCvHtml } from '../../server/services/cv-html.js';
import { completeness } from '../../server/services/completeness.js';
import { buildExercisesFrom, publicExercises, grade, reviewCard } from '../../server/services/learning-core.js';
import { layout } from '../../server/services/email-layout.js';
import { CV } from '../../server/lib/cv-i18n.js';
import { levelRank, TRADES, MATERIALS, PROCESSES, POSITIONS, STANDARDS } from '../../server/lib/domain.js';

export const DEMO_PASSWORD = 'OrbeDemo#2026';
const KEY = 'orbe.demo.v1';
const PACKS = { en: courseEn, fr: courseFr };
const BASE = new URL(import.meta.env.BASE_URL, document.baseURI).href;

export class DemoError extends Error {
  constructor(status, code, details) {
    super(code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
const err = (status, code, details) => new DemoError(status, code, details);

/* ------------------------------------------------------------- store */
const clone = (x) => JSON.parse(JSON.stringify(x));
let db = load();

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s.generatedAt === SEED.generatedAt) return s;
    }
  } catch {
    /* storage unavailable: memory only */
  }
  return { ...clone(SEED), session: null, recordings: [], learn_disabled: [] };
}
function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* quota or blocked storage: keep in memory */
  }
}
export function resetDemo() {
  db = { ...clone(SEED), session: null, recordings: [], learn_disabled: [] };
  save();
}

const now = () => new Date().toISOString();
const today = () => now().slice(0, 10);
const addDays = (n) => new Date(Date.now() + n * 864e5).toISOString();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join('');
const by = (k, dir = -1) => (a, b) => ((a[k] || '') < (b[k] || '') ? -dir : (a[k] || '') > (b[k] || '') ? dir : 0);
const user = (id) => db.users.find((u) => u.id === id);
const company = (id) => db.companies.find((c) => c.id === id);
const vacancy = (id) => db.vacancies.find((v) => v.id === id);
const term = (id) => glossary.find((g) => g.id === id);

function notify(userId, type, payload = {}) {
  db.notifications.push({ id: uid(), user_id: userId, type, payload, read_at: null, created_at: now() });
}
function audit(action, entity, entityId, meta = {}) {
  db.audit_log.unshift({ id: Date.now(), actor_id: db.session?.userId || null, action, entity, entity_id: entityId, meta: JSON.stringify(meta), ip: 'demo', created_at: now() });
  db.audit_log = db.audit_log.slice(0, 200);
}
const hasConsent = (userId, kind) => {
  const c = db.consents.filter((x) => x.user_id === userId && x.kind === kind).sort(by('id'))[0];
  return !!c?.granted;
};
function addConsent(userId, kind, granted) {
  db.consents.push({ id: Date.now() + Math.random(), user_id: userId, kind, granted: granted ? 1 : 0, version: '2026-12', ip: 'demo', created_at: now() });
}

/* ------------------------------------------------------ domain views */
function publicUser(u) {
  return { id: u.id, email: u.email, role: u.role, name: u.name, locale: u.locale, verified: !!u.email_verified_at, totp: false };
}
function loadFullProfile(userId) {
  const u = user(userId);
  if (!u || u.deleted_at) return null;
  return {
    user: { id: u.id, name: u.name, email: u.email, locale: u.locale, created_at: u.created_at },
    profile: db.profiles.find((p) => p.user_id === userId) || {},
    experiences: db.experiences.filter((e) => e.user_id === userId).sort((a, b) => (b.end_date || '9999').localeCompare(a.end_date || '9999') || (b.start_date || '').localeCompare(a.start_date || '')),
    certifications: db.certifications.filter((c) => c.user_id === userId).sort((a, b) => (b.expires_at || '9999').localeCompare(a.expires_at || '9999')),
    languages: db.profile_languages.filter((l) => l.user_id === userId).map(({ language, level, source }) => ({ language, level, source })),
    portfolio: db.portfolio_items.filter((p) => p.user_id === userId).sort((a, b) => a.sort - b.sort),
    documents: db.documents.filter((d) => d.user_id === userId),
  };
}

/** Image URL for a portfolio item (uploaded in this browser, or one of the site photos). */
export function portfolioUrl(item, size = 'thumb') {
  if (!item) return '';
  if (item.dataUrl) return item.dataUrl;
  return `${BASE}img/${item.img}-${size === 'full' ? 1600 : 640}.webp`;
}

function matchesForUser(userId, minScore = 0) {
  const full = loadFullProfile(userId);
  return db.vacancies
    .filter((v) => v.status === 'open' && company(v.company_id)?.registered)
    .map((v) => {
      const c = company(v.company_id);
      return { vacancy: { ...v, company_name: c.name, sector: c.sector }, ...scoreMatch(full, v) };
    })
    .filter((m) => m.eligible && m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

function cvHtml(userId, { language = 'en', template = 'atelier', vacancyId = null, shareToken = null } = {}) {
  const v = vacancyId ? vacancy(vacancyId) : null;
  const data = buildCvData(loadFullProfile(userId), { language, vacancy: v, company: v ? company(v.company_id) : null });
  return renderCvHtml(data, template, { photoUrl: (p) => portfolioUrl(db.portfolio_items.find((x) => x.id === p.id)) });
}

function createCv(userId, { language = 'en', template = 'atelier', vacancyId = null }) {
  const v = vacancyId ? vacancy(vacancyId) : null;
  const data = buildCvData(loadFullProfile(userId), { language, vacancy: v, company: v ? company(v.company_id) : null });
  const { labels, ...snapshot } = data;
  const cv = { id: uid(), user_id: userId, language, template, vacancy_id: vacancyId, data: snapshot, status: 'ready', created_at: now() };
  db.cvs.push(cv);
  return cv;
}

function sendCv({ userId, vacancyId, companyId, channel = 'auto', score = null, reasons = [] }) {
  const prefs = db.sending_prefs.find((p) => p.user_id === userId) || { cv_language: 'en', cv_template: 'atelier' };
  const c = company(companyId);
  const u = user(userId);
  const v = vacancyId ? vacancy(vacancyId) : null;
  const cv = createCv(userId, { language: prefs.cv_language, template: prefs.cv_template, vacancyId });
  const raw = token();
  const send = {
    id: uid(), user_id: userId, company_id: companyId, vacancy_id: vacancyId, cv_id: cv.id, score, reasons, channel,
    share_token: raw, share_expires_at: addDays(30), status: 'sent', sent_at: now(), viewed_at: null, updated_at: now(), created_at: now(),
  };
  db.sends.push(send);
  const L = CV[prefs.cv_language] || CV.en;
  const mail = layout({
    heading: `${u.name}${v ? `, ${L.trades[v.trade] || v.trade}` : ''}.`,
    paragraphs: [
      v ? `A qualified professional registered with ORBE matches your vacancy "${v.title}"${score != null ? ` (match score ${score}/100)` : ''}.` : 'A qualified professional registered with ORBE would like to be considered by your company.',
      'The secure link below opens the full profile, CV and work portfolio. It is valid for 30 days. The professional consented to this introduction.',
    ],
    cta: { label: 'View profile and CV', url: `https://demo.orbe/p/${raw}` },
    footer: 'You receive this because your company is registered on ORBE. ORBE · Lisboa, Portugal',
    unsubscribeUrl: 'https://demo.orbe/unsubscribe',
  });
  db.email_outbox.unshift({ id: uid(), to_email: c.contact_email, subject: `ORBE · ${u.name}${v ? ` — ${v.title}` : ''}`, html: mail.html, category: 'cv_send', status: 'sent', created_at: now() });
  notify(userId, 'cv_sent', { sendId: send.id, company: c.name, vacancy: v?.title || null });
  if (c.owner_user_id) notify(c.owner_user_id, 'cv_received', { sendId: send.id, professional: u.name, vacancy: v?.title || null });
  audit(`send.${channel}`, 'send', send.id, { userId, companyId, score });
  return send;
}

function runSending() {
  const results = [];
  for (const prefs of db.sending_prefs) {
    const u = user(prefs.user_id);
    if (!prefs.enabled || prefs.paused || !u || u.deleted_at || !u.email_verified_at || !hasConsent(u.id, 'cv_sending')) continue;
    let room = prefs.max_per_week - db.sends.filter((s) => s.user_id === u.id && s.created_at > addDays(-7)).length;
    const seen = new Set();
    for (const m of matchesForUser(u.id, prefs.min_score)) {
      if (room <= 0) break;
      const v = m.vacancy;
      if ((prefs.blocked_companies || []).includes(v.company_id) || seen.has(v.company_id)) continue;
      if (prefs.sectors?.length && !prefs.sectors.includes(v.sector)) continue;
      if (prefs.countries?.length && v.country && !prefs.countries.map((x) => x.toLowerCase()).includes(v.country.toLowerCase())) continue;
      if (db.sends.some((s) => s.user_id === u.id && s.company_id === v.company_id && s.status !== 'failed' && s.created_at > addDays(-90))) continue;
      seen.add(v.company_id);
      results.push(sendCv({ userId: u.id, vacancyId: v.id, companyId: v.company_id, score: m.score, reasons: m.reasons }));
      room--;
    }
  }
  return results;
}

/* learning */
function lessonRows(lang) {
  const pack = PACKS[lang];
  const rows = [];
  for (const lv of pack.levels) for (const unit of lv.units) for (const l of unit.lessons) rows.push({ id: `${lang}.${lv.level}.${l.slug}`, language: lang, level: lv.level, lesson: l });
  return rows;
}
const lessonRow = (id) => {
  const lang = id.split('.')[0];
  return PACKS[lang] ? lessonRows(lang).find((r) => r.id === id) : null;
};
function addXp(userId, xp) {
  const d = today();
  const a = db.activity.find((x) => x.user_id === userId && x.day === d);
  if (a) a.xp += xp;
  else db.activity.push({ user_id: userId, day: d, xp });
}
function streak(userId) {
  const days = new Set(db.activity.filter((a) => a.user_id === userId).map((a) => a.day));
  let n = 0;
  let d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d = new Date(Date.now() - 864e5);
  while (days.has(d.toISOString().slice(0, 10))) {
    n++;
    d = new Date(d.getTime() - 864e5);
  }
  return n;
}
function learningStats(userId) {
  return {
    streak: streak(userId),
    xpWeek: db.activity.filter((a) => a.user_id === userId && a.day > addDays(-7).slice(0, 10)).reduce((s, a) => s + a.xp, 0),
    languages: Object.keys(PACKS).map((lang) => {
      const rows = lessonRows(lang);
      return { language: lang, total: rows.length, done: rows.filter((r) => db.lesson_progress.some((p) => p.user_id === userId && p.lesson_id === r.id)).length };
    }),
    due: db.flashcards.filter((f) => f.user_id === userId && f.due_at <= now()).length,
    certificates: db.certificates.filter((c) => c.user_id === userId).sort(by('issued_at')),
  };
}
function completeLesson(userId, row, score) {
  const passed = score >= 70;
  const prev = db.lesson_progress.find((p) => p.user_id === userId && p.lesson_id === row.id);
  if (passed && (!prev || score > prev.score)) {
    if (prev) Object.assign(prev, { score, completed_at: now() });
    else db.lesson_progress.push({ user_id: userId, lesson_id: row.id, score, completed_at: now() });
  }
  addXp(userId, 5 + Math.round(score / 10));
  let certificate = null;
  if (passed) {
    for (const id of row.lesson.vocab) {
      if (!db.flashcards.some((f) => f.user_id === userId && f.term_id === id && f.language === row.language)) {
        db.flashcards.push({ user_id: userId, term_id: id, language: row.language, ease: 2.5, interval_days: 0, reps: 0, due_at: now() });
      }
    }
    const level = lessonRows(row.language).filter((r) => r.level === row.level);
    const done = level.every((r) => db.lesson_progress.some((p) => p.user_id === userId && p.lesson_id === r.id));
    if (done && !db.certificates.some((c) => c.user_id === userId && c.language === row.language && c.level === row.level)) {
      const code = `ORBE-${row.language.toUpperCase()}-${row.level}-${token().slice(0, 8).toUpperCase()}`;
      certificate = { language: row.language, level: row.level, code };
      db.certificates.push({ id: uid(), user_id: userId, ...certificate, issued_at: now() });
      const cur = db.profile_languages.find((l) => l.user_id === userId && l.language === row.language);
      if (!cur) db.profile_languages.push({ user_id: userId, language: row.language, level: row.level, source: 'orbe' });
      else if (levelRank(cur.level) <= levelRank(row.level)) Object.assign(cur, { level: row.level, source: 'orbe' });
      notify(userId, 'certificate', certificate);
    }
  }
  return { passed, certificate };
}

/* ---------------------------------------------------------- routing */
const routes = [];
const route = (method, pattern, roles, fn) => {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}$`);
  routes.push({ method, re, keys, roles, fn });
};
const ANY = null;
const ALL = ['professional', 'company', 'hr', 'admin'];
const PRO = ['professional'];
const CO = ['company'];
const STAFF = ['hr', 'admin'];
const ADMIN = ['admin'];

export async function handle(method, fullPath, body, form) {
  const [path, qs] = fullPath.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  for (const r of routes) {
    if (r.method !== method) continue;
    const m = path.match(r.re);
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const me = db.session ? user(db.session.userId) : null;
    if (r.roles) {
      if (!me) throw err(401, 'unauthenticated');
      if (!r.roles.includes(me.role)) throw err(403, 'forbidden');
    }
    if (form) body = Object.fromEntries(form.entries());
    const out = await r.fn({ params, q, body: body || {}, me });
    if (method !== 'GET') save();
    return out;
  }
  throw err(404, 'not_found');
}

/* auth ---------------------------------------------------------------- */
route('GET', '/auth/me', ANY, ({ me }) => ({ user: me ? publicUser(me) : null, mfaPending: false }));
route('POST', '/auth/login', ANY, ({ body }) => {
  const u = db.users.find((x) => x.email.toLowerCase() === String(body.email || '').trim().toLowerCase() && !x.deleted_at);
  if (!u || (u.demo ? body.password !== DEMO_PASSWORD : u.password !== body.password)) throw err(401, 'invalid_credentials');
  db.session = { userId: u.id };
  audit('auth.login', 'user', u.id);
  return { user: publicUser(u) };
});
route('POST', '/auth/logout', ANY, () => {
  db.session = null;
  return { ok: true };
});
route('POST', '/auth/register', ANY, ({ body }) => {
  const email = String(body.email || '').trim();
  const details = {};
  if (!body.name || body.name.trim().length < 2) details.name = 'required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) details.email = 'email';
  if (body.role === 'company' && !body.companyName) details.companyName = 'required';
  if (Object.keys(details).length) throw err(400, 'validation', details);
  if (!body.acceptTerms) throw err(400, 'terms_required');
  if (!body.password || body.password.length < 10) throw err(400, 'password_too_short');
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw err(409, 'email_taken');
  const id = uid();
  db.users.push({ id, email, role: body.role === 'company' ? 'company' : 'professional', name: body.name.trim(), locale: body.locale || 'pt', email_verified_at: null, created_at: now(), password: body.password });
  addConsent(id, 'terms', true);
  addConsent(id, 'privacy', true);
  addConsent(id, 'marketing', !!body.marketing);
  if (body.role === 'company') {
    db.companies.push({ id: uid(), owner_user_id: id, name: body.companyName, sector: null, country: null, city: null, website: null, description: null, contact_name: body.name, contact_email: email, registered: 1, crm_status: 'new', hr_owner_id: null, created_at: now() });
  } else {
    db.profiles.push({ user_id: id, materials: [], welding_processes: [], welding_positions: [], standards: [], mobility_countries: [], availability: 'immediate', travel: true, relocation: false, salary_currency: 'EUR', salary_period: 'month' });
    db.sending_prefs.push({ user_id: id, enabled: false, paused: false, sectors: [], countries: [], blocked_companies: [], min_score: 60, max_per_week: 5, cv_language: 'en', cv_template: 'atelier' });
  }
  const t = token();
  db.verify = { ...(db.verify || {}), [t]: id };
  db.session = { userId: id };
  audit('auth.register', 'user', id);
  return { user: publicUser(user(id)), devVerifyToken: t };
});
route('POST', '/auth/verify', ANY, ({ body }) => {
  const id = db.verify?.[body.token];
  if (!id) throw err(400, 'token_invalid');
  delete db.verify[body.token];
  user(id).email_verified_at = now();
  return { ok: true };
});
route('POST', '/auth/resend-verification', ALL, () => ({ ok: true }));
route('POST', '/auth/forgot', ANY, ({ body }) => {
  const u = db.users.find((x) => x.email.toLowerCase() === String(body.email || '').toLowerCase());
  if (!u) return { ok: true };
  const t = token();
  db.reset = { ...(db.reset || {}), [t]: u.id };
  return { ok: true, devResetToken: t };
});
route('POST', '/auth/reset', ANY, ({ body }) => {
  const id = db.reset?.[body.token];
  if (!id) throw err(400, 'token_invalid');
  if (!body.password || body.password.length < 10) throw err(400, 'password_too_short');
  delete db.reset[body.token];
  Object.assign(user(id), { password: body.password, demo: false });
  return { ok: true };
});
route('POST', '/auth/password', ALL, ({ body, me }) => {
  if (me.demo ? body.current !== DEMO_PASSWORD : body.current !== me.password) throw err(400, 'invalid_credentials');
  if (!body.next || body.next.length < 10) throw err(400, 'password_too_short');
  Object.assign(me, { password: body.next, demo: false });
  return { ok: true };
});
for (const p of ['/auth/2fa/setup', '/auth/2fa/enable', '/auth/2fa/disable']) route('POST', p, ALL, () => { throw err(400, 'demo_unavailable'); });

/* me ------------------------------------------------------------------ */
route('GET', '/me/dashboard', ALL, ({ me }) => {
  const out = { notifications: db.notifications.filter((n) => n.user_id === me.id).sort(by('created_at')).slice(0, 12) };
  if (me.role === 'professional') {
    const full = loadFullProfile(me.id);
    const mine = db.sends.filter((s) => s.user_id === me.id);
    out.completeness = completeness(full);
    out.learning = learningStats(me.id);
    out.sends = {
      total: mine.length,
      viewed: mine.filter((s) => s.viewed_at).length,
      interested: mine.filter((s) => ['interested', 'interview', 'hired'].includes(s.status)).length,
      recent: mine.sort(by('created_at')).slice(0, 5).map((s) => ({ id: s.id, status: s.status, created_at: s.created_at, company: company(s.company_id)?.name, vacancy: vacancy(s.vacancy_id)?.title })),
    };
    out.saved = db.bookmarks.filter((b) => b.user_id === me.id).map((b) => db.materials.find((m) => m.id === b.material_id)).filter(Boolean).map((m) => ({ id: m.id, slug: m.slug, title: m.title, category: m.category }));
    out.portfolioCount = full.portfolio.length;
    out.trade = full.profile.trade;
    const p = db.sending_prefs.find((x) => x.user_id === me.id);
    out.sending = { enabled: p?.enabled ? 1 : 0, paused: p?.paused ? 1 : 0 };
  }
  if (me.role === 'company') {
    const c = db.companies.find((x) => x.owner_user_id === me.id);
    out.company = { id: c.id, name: c.name };
    out.stats = {
      vacancies: db.vacancies.filter((v) => v.company_id === c.id && v.status === 'open').length,
      received: db.sends.filter((s) => s.company_id === c.id).length,
      interviews: db.sends.filter((s) => s.company_id === c.id && s.status === 'interview').length,
    };
  }
  return out;
});
route('POST', '/me/notifications/read', ALL, ({ me }) => {
  db.notifications.filter((n) => n.user_id === me.id && !n.read_at).forEach((n) => { n.read_at = now(); });
  return { ok: true };
});
route('PUT', '/me/locale', ALL, ({ me, body }) => { me.locale = body.locale; return { ok: true }; });
route('GET', '/me/consents', ALL, ({ me }) => {
  const history = db.consents.filter((c) => c.user_id === me.id).sort(by('id')).map(({ kind, granted, version, created_at }) => ({ kind, granted, version, created_at }));
  const current = {};
  for (const c of history) if (!(c.kind in current)) current[c.kind] = !!c.granted;
  return { current, history };
});
route('PUT', '/me/consents', ALL, ({ me, body }) => {
  for (const [kind, granted] of Object.entries(body)) {
    addConsent(me.id, kind, granted);
    if (kind === 'cv_sending' && !granted) {
      const p = db.sending_prefs.find((x) => x.user_id === me.id);
      if (p) p.enabled = false;
    }
  }
  return { ok: true };
});
route('POST', '/me/delete', ALL, ({ me, body }) => {
  if (me.demo ? body.password !== DEMO_PASSWORD : body.password !== me.password) throw err(400, 'invalid_credentials');
  for (const t of ['profiles', 'experiences', 'certifications', 'profile_languages', 'documents', 'portfolio_items', 'cvs', 'sending_prefs', 'lesson_progress', 'flashcards', 'activity', 'certificates', 'bookmarks', 'notifications']) {
    db[t] = db[t].filter((x) => x.user_id !== me.id);
  }
  db.sends.filter((s) => s.user_id === me.id).forEach((s) => { s.share_expires_at = now(); });
  Object.assign(me, { email: `deleted+${me.id}@invalid`, name: 'Deleted user', deleted_at: now() });
  db.session = null;
  return { ok: true };
});
route('GET', '/me/export', ALL, ({ me }) => ({
  exportedAt: now(),
  account: publicUser(me),
  profile: me.role === 'professional' ? loadFullProfile(me.id) : null,
  consents: db.consents.filter((c) => c.user_id === me.id),
  sends: db.sends.filter((s) => s.user_id === me.id).map((s) => ({ id: s.id, status: s.status, sent_at: s.sent_at, company: company(s.company_id)?.name })),
  learning: { progress: db.lesson_progress.filter((p) => p.user_id === me.id), certificates: db.certificates.filter((c) => c.user_id === me.id) },
}));

/* profile ------------------------------------------------------------- */
const profileOut = (id) => {
  const full = loadFullProfile(id);
  return { ...full, completeness: completeness(full) };
};
route('GET', '/profile', PRO, ({ me }) => profileOut(me.id));
route('PUT', '/profile', PRO, ({ me, body }) => {
  const p = db.profiles.find((x) => x.user_id === me.id);
  if (body.name) me.name = body.name;
  if (body.trade && !TRADES.includes(body.trade)) throw err(400, 'validation', { trade: 'enum' });
  const allowed = ['headline', 'phone', 'nationality', 'country', 'city', 'trade', 'years_experience', 'materials', 'pipe_size_min', 'pipe_size_max', 'welding_processes', 'welding_positions', 'standards', 'availability', 'mobility_countries', 'travel', 'relocation', 'salary_expectation', 'salary_currency', 'salary_period', 'summary'];
  for (const k of allowed) if (k in body) p[k] = ['years_experience', 'pipe_size_min', 'pipe_size_max', 'salary_expectation'].includes(k) && body[k] != null ? Number(body[k]) : body[k];
  p.materials = (p.materials || []).filter((x) => MATERIALS.includes(x));
  p.welding_processes = (p.welding_processes || []).filter((x) => PROCESSES.includes(x));
  p.welding_positions = (p.welding_positions || []).filter((x) => POSITIONS.includes(x));
  p.standards = (p.standards || []).filter((x) => STANDARDS.includes(x));
  p.updated_at = now();
  return profileOut(me.id);
});
route('POST', '/profile/experiences', PRO, ({ me, body }) => {
  if (!body.company || !body.role) throw err(400, 'validation', { company: 'required' });
  const id = uid();
  db.experiences.push({ id, user_id: me.id, company: body.company, role: body.role, location: body.location || null, start_date: body.start_date || null, end_date: body.end_date || null, description: body.description || null, tags: [] });
  return { id };
});
route('PUT', '/profile/experiences/:id', PRO, ({ me, params, body }) => {
  const e = db.experiences.find((x) => x.id === params.id && x.user_id === me.id);
  if (!e) throw err(404, 'not_found');
  Object.assign(e, { company: body.company, role: body.role, location: body.location || null, start_date: body.start_date || null, end_date: body.end_date || null, description: body.description || null });
  return { ok: true };
});
route('DELETE', '/profile/experiences/:id', PRO, ({ me, params }) => {
  db.experiences = db.experiences.filter((x) => !(x.id === params.id && x.user_id === me.id));
  return { ok: true };
});
route('POST', '/profile/certifications', PRO, ({ me, body }) => {
  if (!body.name) throw err(400, 'validation', { name: 'required' });
  const id = uid();
  db.certifications.push({ id, user_id: me.id, name: body.name, issuer: body.issuer || null, code: body.code || null, issued_at: body.issued_at || null, expires_at: body.expires_at || null });
  return { id };
});
route('DELETE', '/profile/certifications/:id', PRO, ({ me, params }) => {
  db.certifications = db.certifications.filter((x) => !(x.id === params.id && x.user_id === me.id));
  return { ok: true };
});
route('PUT', '/profile/languages', PRO, ({ me, body }) => {
  db.profile_languages = db.profile_languages.filter((l) => !(l.user_id === me.id && l.source === 'self'));
  for (const l of body.languages || []) {
    if (!db.profile_languages.some((x) => x.user_id === me.id && x.language === l.language)) db.profile_languages.push({ user_id: me.id, language: l.language, level: l.level, source: 'self' });
  }
  return { languages: db.profile_languages.filter((l) => l.user_id === me.id) };
});

/** Compress an uploaded photo in the browser (max 1600 px, WebP), as the server does with sharp. */
async function compressImage(file) {
  if (!file?.type?.startsWith('image/')) throw err(422, 'upload_rejected');
  const bitmap = await createImageBitmap(file).catch(() => { throw err(422, 'upload_rejected'); });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL('image/webp', 0.72), width: canvas.width, height: canvas.height };
}
route('POST', '/profile/portfolio', PRO, async ({ me, body }) => {
  if (!body.image || !body.title) throw err(400, 'file_required');
  const img = await compressImage(body.image);
  const item = {
    id: uid(), user_id: me.id, title: body.title, description: body.description || null, material: body.material || null, size: body.size || null,
    location: body.location || null, work_date: body.work_date || null, visibility: body.visibility || 'companies', ...img,
    sort: db.portfolio_items.filter((p) => p.user_id === me.id).length, created_at: now(),
  };
  db.portfolio_items.push(item);
  return item;
});
route('PATCH', '/profile/portfolio/:id', PRO, ({ me, params, body }) => {
  const p = db.portfolio_items.find((x) => x.id === params.id && x.user_id === me.id);
  if (!p) throw err(404, 'not_found');
  Object.assign(p, body);
  return p;
});
route('DELETE', '/profile/portfolio/:id', PRO, ({ me, params }) => {
  db.portfolio_items = db.portfolio_items.filter((x) => !(x.id === params.id && x.user_id === me.id));
  return { ok: true };
});
route('POST', '/profile/documents', PRO, ({ me, body }) => {
  const f = body.file;
  if (!f) throw err(400, 'file_required');
  db.documents.push({ id: uid(), user_id: me.id, title: body.title || f.name, doc_type: null, original_name: f.name, mime: f.type, size: f.size, created_at: now() });
  return { ok: true };
});
route('DELETE', '/profile/documents/:id', PRO, ({ me, params }) => {
  db.documents = db.documents.filter((d) => !(d.id === params.id && d.user_id === me.id));
  return { ok: true };
});

/* cv ------------------------------------------------------------------ */
route('GET', '/cv/preview', PRO, ({ me, q }) => cvHtml(me.id, { language: q.language, template: q.template, vacancyId: q.vacancyId }));
route('GET', '/cv', PRO, ({ me }) => ({
  cvs: db.cvs.filter((c) => c.user_id === me.id).sort(by('created_at')).map((c) => {
    const v = vacancy(c.vacancy_id);
    return { id: c.id, language: c.language, template: c.template, status: c.status, created_at: c.created_at, vacancy_id: c.vacancy_id, vacancy_title: v?.title || null, company_name: v ? company(v.company_id)?.name : null };
  }),
}));
route('POST', '/cv', PRO, ({ me, body }) => {
  const cv = createCv(me.id, body);
  return { id: cv.id, status: 'pending' };
});
route('GET', '/cv/:id', PRO, ({ me, params }) => {
  const c = db.cvs.find((x) => x.id === params.id && x.user_id === me.id);
  if (!c) throw err(404, 'not_found');
  return c;
});
route('GET', '/cv/:id/html', ANY, ({ params }) => {
  const c = db.cvs.find((x) => x.id === params.id);
  if (!c) throw err(404, 'not_found');
  return cvHtml(c.user_id, { language: c.language, template: c.template, vacancyId: c.vacancy_id });
});

/* sending ------------------------------------------------------------- */
route('GET', '/sending/matches', PRO, ({ me }) => ({
  matches: matchesForUser(me.id, 30).slice(0, 30).map((m) => ({
    score: m.score,
    reasons: m.reasons,
    vacancy: { id: m.vacancy.id, title: m.vacancy.title, trade: m.vacancy.trade, country: m.vacancy.country, city: m.vacancy.city, start_date: m.vacancy.start_date, duration: m.vacancy.duration, company: m.vacancy.company_name, company_id: m.vacancy.company_id, sector: m.vacancy.sector },
    sent: db.sends.some((s) => s.user_id === me.id && s.company_id === m.vacancy.company_id && s.status !== 'failed'),
  })),
}));
route('GET', '/sending/prefs', PRO, ({ me }) => ({
  prefs: db.sending_prefs.find((p) => p.user_id === me.id),
  consent: hasConsent(me.id, 'cv_sending'),
  sectors: [...new Set(db.companies.filter((c) => c.registered && c.sector).map((c) => c.sector))].sort(),
  companies: db.companies.filter((c) => c.registered).map(({ id, name, sector, country }) => ({ id, name, sector, country })),
}));
route('PUT', '/sending/prefs', PRO, ({ me, body }) => {
  const p = db.sending_prefs.find((x) => x.user_id === me.id);
  if ('consent' in body) {
    addConsent(me.id, 'cv_sending', body.consent);
    audit(body.consent ? 'consent.cv_sending.granted' : 'consent.cv_sending.withdrawn', 'user', me.id);
    if (!body.consent) p.enabled = false;
    delete body.consent;
  }
  if (body.enabled && !hasConsent(me.id, 'cv_sending')) throw err(400, 'consent_required');
  Object.assign(p, body, { updated_at: now() });
  return { ok: true };
});
route('GET', '/sending/history', PRO, ({ me }) => ({
  sends: db.sends.filter((s) => s.user_id === me.id).sort(by('created_at')).map((s) => {
    const cv = db.cvs.find((c) => c.id === s.cv_id);
    return { ...s, company: company(s.company_id)?.name, company_country: company(s.company_id)?.country, vacancy: vacancy(s.vacancy_id)?.title || null, cv_language: cv?.language, cv_template: cv?.template };
  }),
}));
route('POST', '/sending/send', PRO, ({ me, body }) => {
  if (!hasConsent(me.id, 'cv_sending')) throw err(400, 'consent_required');
  const m = matchesForUser(me.id).find((x) => x.vacancy.id === body.vacancyId);
  if (!m) throw err(404, 'vacancy_not_found');
  if (db.sends.some((s) => s.user_id === me.id && s.company_id === m.vacancy.company_id && s.status !== 'failed' && s.created_at > addDays(-90))) throw err(400, 'already_sent');
  const s = sendCv({ userId: me.id, vacancyId: m.vacancy.id, companyId: m.vacancy.company_id, channel: 'manual', score: m.score, reasons: m.reasons });
  return { id: s.id, status: s.status };
});

/* public share (what the company sees) -------------------------------- */
const shareOf = (t) => {
  const s = db.sends.find((x) => x.share_token === t);
  if (!s) throw err(404, 'link_invalid');
  if (s.share_expires_at < now()) throw err(410, 'link_expired');
  return s;
};
route('GET', '/public/share/:token', ANY, ({ params }) => {
  const s = shareOf(params.token);
  if (!s.viewed_at) {
    Object.assign(s, { viewed_at: now(), updated_at: now(), status: s.status === 'sent' ? 'viewed' : s.status });
    notify(s.user_id, 'cv_viewed', { sendId: s.id, company: company(s.company_id).name });
    save();
  }
  const full = loadFullProfile(s.user_id);
  const cv = db.cvs.find((c) => c.id === s.cv_id);
  const v = vacancy(s.vacancy_id);
  const data = buildCvData(full, { language: cv?.language || 'en', vacancy: v, company: company(s.company_id) });
  return {
    status: s.status,
    company: company(s.company_id).name,
    vacancy: v?.title || null,
    score: s.score,
    cv: { ...data, labels: undefined, email: undefined, phone: undefined },
    contact: ['interested', 'interview', 'hired'].includes(s.status) ? { email: full.user.email, phone: full.profile.phone } : null,
    portfolio: full.portfolio.filter((p) => p.visibility === 'companies'),
    expires: s.share_expires_at,
    cvId: s.cv_id,
  };
});
route('POST', '/public/share/:token/respond', ANY, ({ params, body }) => {
  const s = shareOf(params.token);
  Object.assign(s, { status: body.action, updated_at: now() });
  const c = company(s.company_id);
  notify(s.user_id, `company_${body.action}`, { sendId: s.id, company: c.name });
  if (body.action !== 'declined' && ['new', 'contacted'].includes(c.crm_status)) c.crm_status = body.action === 'interview' ? 'interview' : 'interested';
  return { ok: true, status: body.action };
});

/* company ------------------------------------------------------------- */
const myCompany = (me) => {
  const c = db.companies.find((x) => x.owner_user_id === me.id);
  if (!c) throw err(404, 'company_not_found');
  return c;
};
route('GET', '/company', CO, ({ me }) => ({ company: myCompany(me) }));
route('PUT', '/company', CO, ({ me, body }) => {
  const c = myCompany(me);
  Object.assign(c, body);
  return { company: c };
});
route('GET', '/company/vacancies', CO, ({ me }) => {
  const c = myCompany(me);
  return { vacancies: db.vacancies.filter((v) => v.company_id === c.id).sort(by('created_at')).map((v) => ({ ...v, received: db.sends.filter((s) => s.vacancy_id === v.id).length })) };
});
route('POST', '/company/vacancies', CO, ({ me, body }) => {
  if (!body.title || !body.trade) throw err(400, 'validation', { title: 'required' });
  const id = uid();
  db.vacancies.push({ id, company_id: myCompany(me).id, ...body, created_at: now() });
  return { id };
});
route('PUT', '/company/vacancies/:id', CO, ({ me, params, body }) => {
  const v = db.vacancies.find((x) => x.id === params.id && x.company_id === myCompany(me).id);
  if (!v) throw err(404, 'not_found');
  Object.assign(v, body);
  return { ok: true };
});
route('GET', '/company/vacancies/:id/matches', CO, ({ me, params }) => {
  const v = db.vacancies.find((x) => x.id === params.id && x.company_id === myCompany(me).id);
  if (!v) throw err(404, 'not_found');
  const list = db.sending_prefs
    .filter((p) => p.enabled && user(p.user_id) && !user(p.user_id).deleted_at)
    .map((p) => {
      const full = loadFullProfile(p.user_id);
      const m = scoreMatch(full, v);
      return m.eligible && m.score >= 40 ? { userId: p.user_id, name: full.user.name, trade: full.profile.trade, headline: full.profile.headline, city: full.profile.city, country: full.profile.country, years: full.profile.years_experience, availability: full.profile.availability, score: m.score, reasons: m.reasons } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
  return { matches: list };
});
route('GET', '/company/received', CO, ({ me }) => {
  const c = myCompany(me);
  return {
    received: db.sends.filter((s) => s.company_id === c.id && !user(s.user_id)?.deleted_at).sort(by('created_at')).map((s) => {
      const p = db.profiles.find((x) => x.user_id === s.user_id) || {};
      return { id: s.id, status: s.status, score: s.score, sent_at: s.sent_at, viewed_at: s.viewed_at, user_id: s.user_id, cv_id: s.cv_id, name: user(s.user_id).name, trade: p.trade, city: p.city, country: p.country, years_experience: p.years_experience, vacancy: vacancy(s.vacancy_id)?.title };
    }),
  };
});
route('POST', '/company/received/:id/status', CO, ({ me, params, body }) => {
  const c = myCompany(me);
  const s = db.sends.find((x) => x.id === params.id && x.company_id === c.id);
  if (!s) throw err(404, 'not_found');
  Object.assign(s, { status: body.status, updated_at: now(), viewed_at: s.viewed_at || now() });
  notify(s.user_id, body.status === 'viewed' ? 'cv_viewed' : `company_${body.status}`, { sendId: s.id, company: c.name });
  if (body.status === 'interview') db.users.filter((u) => u.role === 'hr').forEach((u) => notify(u.id, 'interview_requested', { sendId: s.id, company: c.name }));
  return { ok: true };
});
route('GET', '/company/professionals/:userId', CO, ({ me, params }) => {
  const c = myCompany(me);
  const sends = db.sends.filter((s) => s.user_id === params.userId && s.company_id === c.id).sort(by('created_at'));
  const discoverable = db.sending_prefs.find((p) => p.user_id === params.userId)?.enabled;
  if (!sends.length && !discoverable) throw err(403, 'forbidden');
  const full = loadFullProfile(params.userId);
  const contact = sends[0] && ['interested', 'interview', 'hired'].includes(sends[0].status);
  return {
    name: full.user.name,
    profile: { ...full.profile, phone: contact ? full.profile.phone : null, salary_expectation: undefined },
    email: contact ? full.user.email : null,
    experiences: full.experiences, certifications: full.certifications, languages: full.languages,
    portfolio: full.portfolio.filter((p) => p.visibility === 'companies'),
    sendStatus: sends[0]?.status || null,
  };
});

/* hr ------------------------------------------------------------------ */
const STAGES = ['new', 'contacted', 'interested', 'interview', 'hired', 'lost'];
const sendRow = (s) => ({ ...s, professional: user(s.user_id)?.name, company: company(s.company_id)?.name, vacancy: vacancy(s.vacancy_id)?.title || null });
route('GET', '/hr/overview', STAFF, ({ me }) => ({
  pipeline: Object.fromEntries(STAGES.map((s) => [s, db.companies.filter((c) => c.crm_status === s).length])),
  tasksDue: db.crm_tasks.filter((t) => !t.done_at && (!t.assignee_id || t.assignee_id === me.id)).sort((a, b) => (a.due_at || '9999').localeCompare(b.due_at || '9999')).map((t) => ({ ...t, company: company(t.company_id)?.name })),
  recentSends: db.sends.slice().sort(by('created_at')).slice(0, 15).map(sendRow),
  interviews: db.sends.filter((s) => s.status === 'interview').map(sendRow),
}));
route('GET', '/hr/companies', STAFF, ({ q }) => {
  const term = (q.q || '').toLowerCase();
  return {
    companies: db.companies.filter((c) => c.name.toLowerCase().includes(term)).sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({
      ...c,
      hr_owner: user(c.hr_owner_id)?.name || null,
      open_vacancies: db.vacancies.filter((v) => v.company_id === c.id && v.status === 'open').length,
      sends: db.sends.filter((s) => s.company_id === c.id).length,
      last_note: db.crm_notes.filter((n) => n.company_id === c.id).sort(by('created_at'))[0]?.created_at || null,
    })),
    stages: STAGES,
  };
});
route('POST', '/hr/companies', STAFF, ({ me, body }) => {
  if (!body.name) throw err(400, 'validation', { name: 'required' });
  const id = uid();
  db.companies.push({ id, owner_user_id: null, ...body, registered: 0, crm_status: 'new', hr_owner_id: me.id, created_at: now() });
  return { id };
});
route('GET', '/hr/companies/:id', STAFF, ({ params }) => {
  const c = company(params.id);
  if (!c) throw err(404, 'not_found');
  return {
    company: c,
    vacancies: db.vacancies.filter((v) => v.company_id === c.id),
    notes: db.crm_notes.filter((n) => n.company_id === c.id).sort(by('created_at')).map((n) => ({ ...n, author: user(n.author_id)?.name })),
    tasks: db.crm_tasks.filter((t) => t.company_id === c.id).map((t) => ({ ...t, assignee: user(t.assignee_id)?.name })),
    sends: db.sends.filter((s) => s.company_id === c.id).sort(by('created_at')).map(sendRow),
    placements: db.placements.filter((p) => p.company_id === c.id).map((p) => ({ ...p, professional: user(p.user_id)?.name })),
    staff: db.users.filter((u) => ['hr', 'admin'].includes(u.role)).map(({ id, name }) => ({ id, name })),
  };
});
route('PATCH', '/hr/companies/:id', STAFF, ({ params, body }) => {
  Object.assign(company(params.id), body);
  return { ok: true };
});
route('POST', '/hr/companies/:id/notes', STAFF, ({ me, params, body }) => {
  db.crm_notes.push({ id: uid(), company_id: params.id, author_id: me.id, body: body.body, created_at: now() });
  return { ok: true };
});
route('POST', '/hr/companies/:id/tasks', STAFF, ({ me, params, body }) => {
  db.crm_tasks.push({ id: uid(), company_id: params.id, assignee_id: body.assignee_id || me.id, title: body.title, due_at: body.due_at || null, done_at: null, created_at: now() });
  return { ok: true };
});
route('PATCH', '/hr/tasks/:id', STAFF, ({ params, body }) => {
  const t = db.crm_tasks.find((x) => x.id === params.id);
  if (t) t.done_at = body.done ? now() : null;
  return { ok: true };
});
route('GET', '/hr/templates', STAFF, () => ({ templates: db.outreach_templates.slice().sort((a, b) => a.name.localeCompare(b.name)) }));
route('POST', '/hr/templates', STAFF, ({ body }) => {
  const id = uid();
  db.outreach_templates.push({ id, ...body });
  return { id };
});
route('POST', '/hr/companies/:id/outreach', STAFF, ({ me, params, body }) => {
  const c = company(params.id);
  const t = db.outreach_templates.find((x) => x.id === body.templateId);
  if (!c?.contact_email) throw err(400, 'no_contact_email');
  const merge = (s) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => ({ company: c.name, contact: c.contact_name || '', sender: me.name })[k] ?? '');
  const suppressed = db.suppressions.some((s) => s.email === c.contact_email);
  const mail = layout({ heading: merge(t.subject), paragraphs: merge(t.body).split(/\n{2,}/), unsubscribeUrl: 'https://demo.orbe/unsubscribe' });
  db.email_outbox.unshift({ id: uid(), to_email: c.contact_email, subject: merge(t.subject), html: mail.html, category: 'outreach', status: suppressed ? 'suppressed' : 'sent', created_at: now() });
  db.crm_notes.push({ id: uid(), company_id: c.id, author_id: me.id, body: `✉ Outreach "${t.name}" ${suppressed ? '— suppressed (unsubscribed)' : 'sent'}`, created_at: now() });
  if (!suppressed && c.crm_status === 'new') c.crm_status = 'contacted';
  return { ok: true, suppressed };
});
route('GET', '/hr/professionals', STAFF, ({ q }) => {
  const term = (q.q || '').toLowerCase();
  return {
    professionals: db.users.filter((u) => u.role === 'professional' && !u.deleted_at).map((u) => {
      const p = db.profiles.find((x) => x.user_id === u.id) || {};
      return { id: u.id, name: u.name, email: u.email, trade: p.trade, city: p.city, country: p.country, availability: p.availability, years_experience: p.years_experience, sending: db.sending_prefs.find((x) => x.user_id === u.id)?.enabled ? 1 : 0, completeness: completeness(loadFullProfile(u.id)).score, consent: hasConsent(u.id, 'cv_sending') };
    }).filter((p) => `${p.name} ${p.trade} ${p.city}`.toLowerCase().includes(term)).sort((a, b) => a.name.localeCompare(b.name)),
  };
});
route('GET', '/hr/professionals/:id', STAFF, ({ params }) => {
  const full = loadFullProfile(params.id);
  if (!full) throw err(404, 'not_found');
  return {
    ...full,
    completeness: completeness(full),
    consent: hasConsent(params.id, 'cv_sending'),
    sends: db.sends.filter((s) => s.user_id === params.id).sort(by('created_at')).map((s) => ({ ...s, company: company(s.company_id)?.name })),
    matches: db.vacancies.filter((v) => v.status === 'open').map((v) => ({ vacancy: { id: v.id, title: v.title, company: company(v.company_id)?.name, company_id: v.company_id }, ...scoreMatch(full, v) })).filter((m) => m.eligible).sort((a, b) => b.score - a.score).slice(0, 10),
  };
});
route('POST', '/hr/sends', STAFF, ({ body }) => {
  if (!hasConsent(body.userId, 'cv_sending')) throw err(400, 'consent_required');
  const v = body.vacancyId ? vacancy(body.vacancyId) : null;
  const m = v ? scoreMatch(loadFullProfile(body.userId), v) : { score: null, reasons: [] };
  const s = sendCv({ userId: body.userId, vacancyId: body.vacancyId || null, companyId: body.companyId, channel: 'hr', score: m.score, reasons: m.reasons });
  return { id: s.id, status: s.status };
});
route('GET', '/hr/sends', STAFF, ({ q }) => ({ sends: db.sends.filter((s) => !q.status || s.status === q.status).sort(by('created_at')).map(sendRow) }));
route('PATCH', '/hr/sends/:id', STAFF, ({ params, body }) => {
  const s = db.sends.find((x) => x.id === params.id);
  Object.assign(s, { status: body.status, updated_at: now() });
  if (['interested', 'interview'].includes(body.status)) notify(s.user_id, `company_${body.status}`, { sendId: s.id, company: company(s.company_id).name });
  return { ok: true };
});
route('POST', '/hr/placements', STAFF, ({ me, body }) => {
  db.placements.push({ id: uid(), user_id: body.userId, company_id: body.companyId, vacancy_id: body.vacancyId || null, start_date: body.start_date || null, created_by: me.id, created_at: now() });
  const s = body.sendId && db.sends.find((x) => x.id === body.sendId);
  if (s) Object.assign(s, { status: 'hired', updated_at: now() });
  company(body.companyId).crm_status = 'hired';
  notify(body.userId, 'placement', { company: company(body.companyId).name });
  return { ok: true };
});

/* learning ------------------------------------------------------------ */
route('GET', '/learn/languages', ALL, ({ me }) => ({
  languages: Object.values(PACKS).filter((p) => !db.learn_disabled.includes(p.code)).map((p) => ({ code: p.code, name: p.name, native: p.native, speech: p.speech })),
  stats: learningStats(me.id),
}));
route('GET', '/learn/:lang/path', ALL, ({ me, params }) => {
  const pack = PACKS[params.lang];
  if (!pack) throw err(404, 'not_found');
  return {
    code: pack.code, name: pack.name, native: pack.native, speech: pack.speech,
    levels: pack.levels.map((lv) => ({
      level: lv.level,
      certified: db.certificates.some((c) => c.user_id === me.id && c.language === pack.code && c.level === lv.level),
      units: lv.units.map((u) => ({
        id: u.id, title: u.title,
        lessons: u.lessons.map((l) => {
          const id = `${pack.code}.${lv.level}.${l.slug}`;
          return { id, title: l.title, topic: l.topic, vocabCount: l.vocab.length, score: db.lesson_progress.find((p) => p.user_id === me.id && p.lesson_id === id)?.score ?? null };
        }),
      })),
    })),
  };
});
route('GET', '/learn/lesson/:id', ALL, ({ me, params }) => {
  const row = lessonRow(params.id);
  if (!row) throw err(404, 'not_found');
  const { exercises } = buildExercisesFrom(row, row.lesson, term);
  const l = row.lesson;
  return {
    id: row.id, language: row.language, level: row.level, speech: PACKS[row.language].speech,
    title: l.title, intro: l.intro, phrases: l.phrases, speaking: l.speaking,
    vocab: l.vocab.map(term).filter(Boolean),
    exercises: publicExercises(exercises),
    progress: db.lesson_progress.find((p) => p.user_id === me.id && p.lesson_id === row.id) || null,
  };
});
route('POST', '/learn/lesson/:id/submit', ALL, ({ me, params, body }) => {
  const row = lessonRow(params.id);
  if (!row) throw err(404, 'not_found');
  const { exercises } = buildExercisesFrom(row, row.lesson, term);
  const g = grade(exercises, body.answers || []);
  const { passed, certificate } = completeLesson(me.id, row, g.score);
  return { ...g, passed, certificate, stats: learningStats(me.id) };
});
route('GET', '/learn/glossary', ALL, ({ q }) => {
  const s = (q.q || '').toLowerCase();
  return {
    terms: glossary.filter((g) => (!q.category || g.category === q.category) && `${g.en} ${g.pt} ${g.fr}`.toLowerCase().includes(s)).sort((a, b) => a.category.localeCompare(b.category) || a.en.localeCompare(b.en)),
    categories: [...new Set(glossary.map((g) => g.category))].sort(),
  };
});
route('GET', '/learn/flashcards', ALL, ({ me, q }) => {
  const lang = q.lang || 'en';
  const mine = db.flashcards.filter((f) => f.user_id === me.id && f.language === lang);
  return { cards: mine.filter((f) => f.due_at <= now()).sort(by('due_at', 1)).slice(0, 30).map((f) => ({ ...f, ...term(f.term_id) })), total: mine.length };
});
route('POST', '/learn/flashcards/review', ALL, ({ me, body }) => {
  const card = db.flashcards.find((f) => f.user_id === me.id && f.term_id === body.termId && f.language === body.language);
  if (!card) throw err(404, 'not_found');
  Object.assign(card, reviewCard(card, Number(body.grade)));
  addXp(me.id, 1);
  return card;
});
route('POST', '/learn/recordings', ALL, ({ me, body }) => {
  db.recordings.push({ id: uid(), user_id: me.id, lesson_id: body.lessonId || null, created_at: now() });
  addXp(me.id, 3);
  return { id: uid() };
});

/* library ------------------------------------------------------------- */
const canAccess = (me, m) => ['hr', 'admin'].includes(me.role) || m.access === 'free'
  || (m.access === 'premium' && db.subscriptions.some((s) => s.user_id === me.id && s.plan === 'premium'))
  || (m.access === 'course' && db.lesson_progress.some((p) => p.user_id === me.id && (!m.course_language || p.lesson_id.startsWith(`${m.course_language}.`))));
route('GET', '/library', ALL, ({ me, q }) => {
  const s = (q.q || '').toLowerCase();
  let rows = db.materials.filter((m) => (!q.category || m.category === q.category) && `${JSON.stringify(m.title)} ${JSON.stringify(m.description)} ${m.slug}`.toLowerCase().includes(s));
  rows = rows.map((m) => ({ ...m, bookmarked: db.bookmarks.some((b) => b.user_id === me.id && b.material_id === m.id), locked: !canAccess(me, m) }));
  if (q.bookmarked === '1') rows = rows.filter((m) => m.bookmarked);
  return { materials: rows, categories: ['handbook', 'table', 'checklist', 'glossary', 'template', 'video', 'course'] };
});
route('POST', '/library/:id/bookmark', ALL, ({ me, params }) => {
  const i = db.bookmarks.findIndex((b) => b.user_id === me.id && b.material_id === params.id);
  if (i >= 0) db.bookmarks.splice(i, 1);
  else db.bookmarks.push({ user_id: me.id, material_id: params.id, created_at: now() });
  return { bookmarked: i < 0 };
});
route('POST', '/library/:id/downloaded', ALL, ({ params }) => {
  const m = db.materials.find((x) => x.id === params.id);
  if (m) m.downloads += 1;
  return { ok: true };
});
route('POST', '/library', STAFF, () => { throw err(400, 'demo_unavailable'); });
route('POST', '/library/:id/versions', STAFF, () => { throw err(400, 'demo_unavailable'); });

/* admin --------------------------------------------------------------- */
function weekKey(iso) {
  const d = new Date(iso);
  const jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const day = Math.floor((d - jan1) / 864e5);
  return `${d.getUTCFullYear()}-${String(Math.floor((day + ((jan1.getUTCDay() + 6) % 7)) / 7)).padStart(2, '0')}`;
}
const weekly = (rows, col) => {
  const m = {};
  for (const r of rows) if (r[col] && r[col] > addDays(-84)) m[weekKey(r[col])] = (m[weekKey(r[col])] || 0) + 1;
  return Object.entries(m).map(([week, n]) => ({ week, n })).sort((a, b) => a.week.localeCompare(b.week));
};
route('GET', '/admin/analytics', ADMIN, () => {
  const sends = db.sends.filter((s) => s.status !== 'failed');
  return {
    totals: {
      professionals: db.users.filter((u) => u.role === 'professional' && !u.deleted_at).length,
      companies: db.companies.filter((c) => c.registered).length,
      prospects: db.companies.filter((c) => !c.registered).length,
      lessonsCompleted: db.lesson_progress.length,
      certificates: db.certificates.length,
      cvsGenerated: db.cvs.length,
      sends: sends.length,
      viewed: db.sends.filter((s) => s.viewed_at).length,
      responses: db.sends.filter((s) => ['interested', 'interview', 'hired', 'declined'].includes(s.status)).length,
      positive: db.sends.filter((s) => ['interested', 'interview', 'hired'].includes(s.status)).length,
      placements: db.placements.length,
      downloads: db.materials.reduce((a, m) => a + m.downloads, 0),
    },
    weekly: {
      registrations: weekly(db.users.filter((u) => u.role === 'professional'), 'created_at'),
      lessons: weekly(db.lesson_progress, 'completed_at'),
      cvs: weekly(db.cvs, 'created_at'),
      sends: weekly(db.sends, 'created_at'),
      placements: weekly(db.placements, 'created_at'),
    },
    funnel: ['sent', 'viewed', 'interested', 'interview', 'hired'].map((stage) => ({ stage, n: db.sends.filter((s) => s.status === stage).length })),
    byTrade: Object.entries(db.profiles.reduce((a, p) => (p.trade ? { ...a, [p.trade]: (a[p.trade] || 0) + 1 } : a), {})).map(([trade, n]) => ({ trade, n })),
    topMaterials: db.materials.slice().sort((a, b) => b.downloads - a.downloads).slice(0, 5),
    queue: [],
  };
});
route('GET', '/admin/users', ADMIN, ({ q }) => {
  const s = (q.q || '').toLowerCase();
  return { users: db.users.filter((u) => `${u.email} ${u.name}`.toLowerCase().includes(s)).sort(by('created_at')).map((u) => ({ ...u, password: undefined, totp_enabled: 0 })) };
});
route('PATCH', '/admin/users/:id', ADMIN, ({ me, params, body }) => {
  const u = user(params.id);
  if (u.id === me.id && body.role && body.role !== 'admin') throw err(400, 'cannot_demote_self');
  if (body.role) u.role = body.role;
  if ('disabled' in body) u.locked_until = body.disabled ? '9999-12-31T00:00:00Z' : null;
  if (body.plan) {
    const s = db.subscriptions.find((x) => x.user_id === u.id);
    if (s) s.plan = body.plan;
    else db.subscriptions.push({ user_id: u.id, plan: body.plan });
  }
  audit('admin.user_update', 'user', u.id, body);
  return { ok: true };
});
route('GET', '/admin/languages', ADMIN, () => ({ languages: Object.values(PACKS).map((p) => ({ code: p.code, name: p.name, enabled: db.learn_disabled.includes(p.code) ? 0 : 1, lessons: lessonRows(p.code).length })) }));
route('PATCH', '/admin/languages/:code', ADMIN, ({ params, body }) => {
  db.learn_disabled = db.learn_disabled.filter((c) => c !== params.code);
  if (!body.enabled) db.learn_disabled.push(params.code);
  return { ok: true };
});
route('POST', '/admin/languages/reload', ADMIN, () => ({ loaded: Object.keys(PACKS) }));
route('GET', '/admin/audit', ADMIN, () => ({ entries: db.audit_log.map((a) => ({ ...a, actor: user(a.actor_id)?.email || null })) }));
route('POST', '/admin/jobs/:type', ADMIN, ({ params }) => {
  if (params.type === 'sending.run') runSending();
  return { id: Date.now() };
});
route('GET', '/admin/outbox', ADMIN, () => ({
  messages: db.email_outbox.map(({ id, to_email, subject, category, status, created_at, html }) => ({ id, to_email, subject, category, status, created_at, shareToken: html.match(/\/p\/([A-Za-z0-9_-]+)/)?.[1] || null })),
}));
route('GET', '/admin/outbox/:id', ADMIN, ({ params }) => db.email_outbox.find((m) => m.id === params.id)?.html || '');

/** Resolves a server file URL used directly in the UI (images, documents). */
export function assetUrl(path) {
  let m = path.match(/^\/api\/files\/portfolio\/([^/]+)\/(thumb|full)/) || path.match(/^\/api\/public\/share\/[^/]+\/photo\/([^/?]+)(?:\?size=(full))?/);
  if (m) return portfolioUrl(db.portfolio_items.find((p) => p.id === m[1]), m[2]);
  m = path.match(/^\/api\/library\/([^/]+)\/download/);
  if (m) {
    const mat = db.materials.find((x) => x.id === m[1]);
    return mat ? `${BASE}demo-files/${mat.slug}.pdf` : '';
  }
  return '';
}

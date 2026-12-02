import { config } from '../config.js';
import { all, one, run } from '../db.js';
import { addDays, now, parseJson, randomToken, sha256, uid } from '../lib/util.js';
import { sign } from '../lib/secret.js';
import { registerJob } from '../jobs/queue.js';
import { layout, sendMail } from './mailer.js';
import { notify } from './notify.js';
import { generateCv } from './cvgen.js';
import { loadFullProfile } from './profile.js';
import { scoreMatch } from './matching.js';
import { CV } from '../lib/cv-i18n.js';

/** Latest recorded consent of a kind (consents are append-only, so history is kept). */
export const hasConsent = (userId, kind) =>
  !!one('SELECT granted FROM consents WHERE user_id = ? AND kind = ? ORDER BY id DESC LIMIT 1', userId, kind)?.granted;

export const unsubscribeUrl = (email) => `${config.appUrl}/api/public/unsubscribe/${encodeURIComponent(sign(`unsub:${email.toLowerCase()}`))}`;

/** All open vacancies of registered companies, scored for one professional. */
export function matchesForUser(userId, { minScore = 0 } = {}) {
  const full = loadFullProfile(userId);
  const vacancies = all(`SELECT v.*, c.name company_name, c.sector, c.country company_country, c.registered
    FROM vacancies v JOIN companies c ON c.id = v.company_id WHERE v.status = 'open' AND c.registered = 1`);
  return vacancies
    .map((v) => ({ vacancy: v, ...scoreMatch(full, v) }))
    .filter((m) => m.eligible && m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

/**
 * Creates the send: tailored CV, secure share link (30 days), email to the company with
 * unsubscribe link, notification + audit. Returns the send row.
 */
export async function sendCv({ userId, vacancyId, companyId, channel = 'auto', score = null, reasons = [], actorId = null }) {
  const prefs = one('SELECT * FROM sending_prefs WHERE user_id = ?', userId) || { cv_language: 'en', cv_template: 'atelier' };
  const company = one('SELECT * FROM companies WHERE id = ?', companyId);
  if (!company?.contact_email) throw new Error('company has no contact email');
  const user = one('SELECT name, email FROM users WHERE id = ?', userId);
  const token = randomToken(24);
  const shareUrl = `${config.appUrl}/p/${token}`;
  const sendId = uid();
  const { cvId } = await generateCv({ userId, language: prefs.cv_language, template: prefs.cv_template, vacancyId, shareUrl });
  run(`INSERT INTO sends (id, user_id, company_id, vacancy_id, cv_id, score, reasons, channel, share_token, share_expires_at, status)
       VALUES (?,?,?,?,?,?,?,?,?,?, 'queued')`,
    sendId, userId, companyId, vacancyId, cvId, score, JSON.stringify(reasons), channel, sha256(token), addDays(now(), config.sending.shareLinkDays));

  const vacancy = vacancyId ? one('SELECT title, trade FROM vacancies WHERE id = ?', vacancyId) : null;
  const L = CV[prefs.cv_language] || CV.en;
  const unsub = unsubscribeUrl(company.contact_email);
  const mail = sendMail({
    to: company.contact_email,
    category: 'cv_send',
    unsubscribeUrl: unsub,
    subject: `ORBE · ${user.name}${vacancy ? ` — ${vacancy.title}` : ''}`,
    ...layout({
      heading: `${user.name}${vacancy ? `, ${L.trades[vacancy.trade] || vacancy.trade}` : ''}.`,
      paragraphs: [
        vacancy
          ? `A qualified professional registered with ORBE matches your vacancy "${vacancy.title}"${score != null ? ` (match score ${score}/100)` : ''}.`
          : 'A qualified professional registered with ORBE would like to be considered by your company.',
        'The secure link below opens the full profile, CV (PDF) and work portfolio. It is valid for 30 days. The professional consented to this introduction.',
      ],
      cta: { label: 'View profile and CV', url: shareUrl },
      footer: 'You receive this because your company is registered on ORBE. ORBE · Lisboa, Portugal',
      unsubscribeUrl: unsub,
    }),
  });
  const status = mail.suppressed ? 'failed' : 'sent';
  run('UPDATE sends SET status = ?, sent_at = ?, updated_at = ? WHERE id = ?', status, now(), now(), sendId);
  if (status === 'sent') {
    notify(userId, 'cv_sent', { sendId, company: company.name, vacancy: vacancy?.title || null });
    if (company.owner_user_id) notify(company.owner_user_id, 'cv_received', { sendId, professional: user.name, vacancy: vacancy?.title || null });
  }
  run('INSERT INTO audit_log (actor_id, action, entity, entity_id, meta) VALUES (?,?,?,?,?)',
    actorId, `send.${channel}`, 'send', sendId, JSON.stringify({ userId, companyId, vacancyId, score, status }));
  return { id: sendId, status, token };
}

/**
 * Automated sending run (scheduled). Safeguards: explicit consent, opt-in prefs, pause,
 * sector/country filters, blocked companies, min score, weekly cap per professional,
 * daily cap per company, global hourly cap, 90-day cooldown per company, suppression list.
 */
export async function runSending() {
  const globalSentLastHour = one("SELECT COUNT(*) n FROM sends WHERE channel = 'auto' AND created_at > ?", addDays(now(), -1 / 24)).n;
  let budget = config.sending.globalPerHour - globalSentLastHour;
  const candidates = all(`SELECT p.* FROM sending_prefs p JOIN users u ON u.id = p.user_id
    WHERE p.enabled = 1 AND p.paused = 0 AND u.deleted_at IS NULL AND u.email_verified_at IS NOT NULL`);
  const results = [];
  for (const prefs of candidates) {
    if (budget <= 0) break;
    if (!hasConsent(prefs.user_id, 'cv_sending')) continue;
    const weekCount = one('SELECT COUNT(*) n FROM sends WHERE user_id = ? AND created_at > ?', prefs.user_id, addDays(now(), -7)).n;
    let room = prefs.max_per_week - weekCount;
    if (room <= 0) continue;
    const sectors = parseJson(prefs.sectors, []);
    const countries = parseJson(prefs.countries, []).map((c) => c.toLowerCase());
    const blocked = new Set(parseJson(prefs.blocked_companies, []));
    const seenCompanies = new Set();
    for (const m of matchesForUser(prefs.user_id, { minScore: prefs.min_score })) {
      if (room <= 0 || budget <= 0) break;
      const v = m.vacancy;
      if (blocked.has(v.company_id) || seenCompanies.has(v.company_id)) continue;
      if (sectors.length && !sectors.includes(v.sector)) continue;
      if (countries.length && v.country && !countries.includes(v.country.toLowerCase())) continue;
      const recent = one("SELECT 1 FROM sends WHERE user_id = ? AND company_id = ? AND created_at > ? AND status != 'failed'", prefs.user_id, v.company_id, addDays(now(), -config.sending.resendCooldownDays));
      if (recent) continue;
      const companyToday = one('SELECT COUNT(*) n FROM sends WHERE company_id = ? AND created_at > ?', v.company_id, addDays(now(), -1)).n;
      if (companyToday >= config.sending.perCompanyPerDay) continue;
      const contact = one('SELECT contact_email FROM companies WHERE id = ?', v.company_id)?.contact_email;
      if (!contact || one('SELECT 1 FROM suppressions WHERE email = ?', contact)) continue;
      seenCompanies.add(v.company_id);
      results.push(await sendCv({ userId: prefs.user_id, vacancyId: v.id, companyId: v.company_id, score: m.score, reasons: m.reasons }));
      room--;
      budget--;
    }
  }
  return results;
}

registerJob('sending.run', async () => {
  await runSending();
});

/** Daily: remind professionals of certifications expiring within 60 days (once per cert per month). */
registerJob('certs.expiry', async () => {
  const soon = addDays(now(), 60).slice(0, 10);
  for (const c of all('SELECT * FROM certifications WHERE expires_at IS NOT NULL AND expires_at >= ? AND expires_at <= ?', now().slice(0, 10), soon)) {
    const already = one("SELECT 1 FROM notifications WHERE user_id = ? AND type = 'cert_expiring' AND payload LIKE ? AND created_at > ?", c.user_id, `%${c.id}%`, addDays(now(), -30));
    if (!already) notify(c.user_id, 'cert_expiring', { certId: c.id, name: c.name, expires: c.expires_at });
  }
});

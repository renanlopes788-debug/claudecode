import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { config } from '../config.js';
import { one, run, tx } from '../db.js';
import { hashPassword, passwordProblem, verifyPassword } from '../lib/password.js';
import { createSession, destroySession, requireAuth } from '../lib/session.js';
import { addDays, ah, bad, HttpError, now, randomToken, sha256, uid, validate } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { layout, sendMail } from '../services/mailer.js';
import { mailT } from '../lib/i18n.js';

export const POLICY_VERSION = '2026-12';
authenticator.options = { window: 1 };

const r = Router();
// Brute-force protection on credential and token endpoints only (not on session checks).
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.isTest ? 1000 : 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'rate_limited' },
});
for (const p of ['/register', '/verify', '/login', '/login/2fa', '/forgot', '/reset', '/password', '/2fa/enable', '/2fa/disable']) r.post(p, limiter);

function issueToken(userId, purpose, hours) {
  const token = randomToken();
  run('INSERT INTO tokens (id, user_id, purpose, expires_at) VALUES (?,?,?,?)', sha256(token), userId, purpose, addDays(now(), hours / 24));
  return token;
}

function useToken(token, purpose) {
  const t = one('SELECT * FROM tokens WHERE id = ? AND purpose = ?', sha256(token || ''), purpose);
  if (!t || t.used_at || t.expires_at < now()) throw bad('token_invalid');
  run('UPDATE tokens SET used_at = ? WHERE id = ?', now(), t.id);
  return t.user_id;
}

function sendVerification(user) {
  const token = issueToken(user.id, 'verify', 48);
  const t = mailT(user.locale);
  const url = `${config.appUrl}/app/verificar?token=${token}`;
  sendMail({ to: user.email, subject: t.verifySubject, ...layout({ heading: t.verifyHeading, paragraphs: [t.verifyBody], cta: { label: t.verifyCta, url } }) });
  return token;
}

export const publicUser = (u) => ({
  id: u.id, email: u.email, role: u.role, name: u.name, locale: u.locale,
  verified: !!(u.verified ?? u.email_verified_at), totp: !!(u.totp ?? u.totp_enabled),
});

r.post('/register', ah(async (req, res) => {
  const b = validate(req.body, {
    name: { type: 'string', required: true, max: 120, min: 2 },
    email: { type: 'string', required: true, email: true },
    password: { type: 'string', required: true, max: 200 },
    role: { type: 'string', required: true, enum: ['professional', 'company'] },
    locale: { type: 'string', enum: ['pt', 'en', 'fr'] },
    companyName: { type: 'string', max: 160 },
    acceptTerms: { type: 'boolean', required: true },
    marketing: { type: 'boolean' },
  });
  if (!b.acceptTerms) throw bad('terms_required');
  const problem = passwordProblem(b.password, b);
  if (problem) throw bad(problem);
  if (b.role === 'company' && !b.companyName) throw new HttpError(400, 'validation', 'validation', { companyName: 'required' });
  if (one('SELECT 1 FROM users WHERE email = ?', b.email)) throw new HttpError(409, 'email_taken');

  const id = uid();
  const hash = await hashPassword(b.password);
  tx(() => {
    run('INSERT INTO users (id, email, password_hash, role, name, locale) VALUES (?,?,?,?,?,?)', id, b.email, hash, b.role, b.name, b.locale || 'pt');
    for (const kind of ['terms', 'privacy']) run('INSERT INTO consents (user_id, kind, granted, version, ip) VALUES (?,?,1,?,?)', id, kind, POLICY_VERSION, req.ip);
    run('INSERT INTO consents (user_id, kind, granted, version, ip) VALUES (?,?,?,?,?)', id, 'marketing', b.marketing ? 1 : 0, POLICY_VERSION, req.ip);
    if (b.role === 'professional') {
      run('INSERT INTO profiles (user_id, public_slug) VALUES (?, ?)', id, randomToken(9));
      run('INSERT INTO sending_prefs (user_id) VALUES (?)', id);
      run('INSERT INTO subscriptions (user_id) VALUES (?)', id);
    } else {
      run('INSERT INTO companies (id, owner_user_id, name, contact_name, contact_email) VALUES (?,?,?,?,?)', uid(), id, b.companyName, b.name, b.email);
    }
  });
  const user = one('SELECT * FROM users WHERE id = ?', id);
  const devToken = sendVerification(user);
  req.user = { id };
  audit(req, 'auth.register', 'user', id, { role: b.role });
  createSession(res, req, id);
  res.status(201).json({ user: publicUser(user), ...(config.exposeDevTokens ? { devVerifyToken: devToken } : {}) });
}));

r.post('/verify', ah(async (req, res) => {
  const userId = useToken(req.body?.token, 'verify');
  run('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?', now(), userId);
  audit({ ...req, user: { id: userId } }, 'auth.verify_email', 'user', userId);
  res.json({ ok: true });
}));

r.post('/resend-verification', requireAuth(), ah(async (req, res) => {
  if (req.user.verified) return res.json({ ok: true });
  sendVerification(one('SELECT * FROM users WHERE id = ?', req.user.id));
  res.json({ ok: true });
}));

r.post('/login', ah(async (req, res) => {
  const b = validate(req.body, { email: { type: 'string', required: true, max: 254 }, password: { type: 'string', required: true, max: 200 } });
  const u = one('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL', b.email);
  // Constant-ish time: always run the KDF, even for unknown accounts.
  const ok = u ? await verifyPassword(b.password, u.password_hash) : (await hashPassword('x'), false);
  if (u?.locked_until && u.locked_until > now()) throw new HttpError(429, 'account_locked');
  if (!ok) {
    if (u) {
      const fails = u.failed_logins + 1;
      run('UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?', fails >= 5 ? 0 : fails, fails >= 5 ? addDays(now(), 15 / 1440) : null, u.id);
      audit({ ip: req.ip, user: { id: u.id } }, 'auth.login_failed', 'user', u.id);
    }
    throw new HttpError(401, 'invalid_credentials');
  }
  run('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ?', u.id);
  if (u.totp_enabled) {
    createSession(res, req, u.id, { mfaPending: true });
    return res.json({ mfaRequired: true });
  }
  createSession(res, req, u.id);
  audit({ ip: req.ip, user: { id: u.id } }, 'auth.login', 'user', u.id);
  res.json({ user: publicUser(u) });
}));

r.post('/login/2fa', ah(async (req, res) => {
  if (!req.pendingUserId) throw new HttpError(401, 'unauthenticated');
  const code = String(req.body?.code || '').replace(/\s/g, '');
  const u = one('SELECT * FROM users WHERE id = ?', req.pendingUserId);
  if (!authenticator.check(code, u.totp_secret)) throw bad('code_invalid');
  destroySession(req, res);
  createSession(res, req, u.id);
  audit({ ip: req.ip, user: { id: u.id } }, 'auth.login', 'user', u.id, { mfa: true });
  res.json({ user: publicUser(u) });
}));

r.post('/logout', (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

r.get('/me', (req, res) => {
  if (!req.user) return res.json({ user: null, mfaPending: !!req.pendingUserId });
  res.json({ user: publicUser(req.user) });
});

r.post('/forgot', ah(async (req, res) => {
  const email = String(req.body?.email || '').trim();
  const u = one('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL', email);
  let devToken;
  if (u) {
    devToken = issueToken(u.id, 'reset', 1);
    const t = mailT(u.locale);
    sendMail({ to: u.email, subject: t.resetSubject, ...layout({ heading: t.resetHeading, paragraphs: [t.resetBody], cta: { label: t.resetCta, url: `${config.appUrl}/app/redefinir?token=${devToken}` } }) });
    audit({ ip: req.ip, user: { id: u.id } }, 'auth.reset_requested', 'user', u.id);
  }
  // Same answer whether or not the account exists (no user enumeration).
  res.json({ ok: true, ...(config.exposeDevTokens && devToken ? { devResetToken: devToken } : {}) });
}));

r.post('/reset', ah(async (req, res) => {
  const { token, password } = req.body || {};
  const t = one('SELECT u.* FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.id = ?', sha256(token || ''));
  const problem = passwordProblem(password, t || {});
  if (problem) throw bad(problem);
  const userId = useToken(token, 'reset');
  run('UPDATE users SET password_hash = ?, failed_logins = 0, locked_until = NULL WHERE id = ?', await hashPassword(password), userId);
  run('DELETE FROM sessions WHERE user_id = ?', userId); // sign out everywhere
  audit({ ip: req.ip, user: { id: userId } }, 'auth.password_reset', 'user', userId);
  res.json({ ok: true });
}));

r.post('/password', requireAuth(), ah(async (req, res) => {
  const u = one('SELECT * FROM users WHERE id = ?', req.user.id);
  if (!(await verifyPassword(String(req.body?.current || ''), u.password_hash))) throw bad('invalid_credentials');
  const problem = passwordProblem(req.body?.next, u);
  if (problem) throw bad(problem);
  run('UPDATE users SET password_hash = ? WHERE id = ?', await hashPassword(req.body.next), u.id);
  run('DELETE FROM sessions WHERE user_id = ? AND id != ?', u.id, req.session.id);
  audit(req, 'auth.password_changed', 'user', u.id);
  res.json({ ok: true });
}));

/* Two-factor authentication (TOTP, RFC 6238) */
r.post('/2fa/setup', requireAuth(), ah(async (req, res) => {
  const secret = authenticator.generateSecret();
  run('UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?', secret, req.user.id);
  const otpauth = authenticator.keyuri(req.user.email, 'ORBE', secret);
  res.json({ secret, otpauth, qr: await QRCode.toDataURL(otpauth, { margin: 1, color: { dark: '#0e0d0b', light: '#f5f1ea' } }) });
}));

r.post('/2fa/enable', requireAuth(), ah(async (req, res) => {
  const u = one('SELECT totp_secret FROM users WHERE id = ?', req.user.id);
  if (!u.totp_secret || !authenticator.check(String(req.body?.code || ''), u.totp_secret)) throw bad('code_invalid');
  run('UPDATE users SET totp_enabled = 1 WHERE id = ?', req.user.id);
  audit(req, 'auth.2fa_enabled', 'user', req.user.id);
  res.json({ ok: true });
}));

r.post('/2fa/disable', requireAuth(), ah(async (req, res) => {
  const u = one('SELECT * FROM users WHERE id = ?', req.user.id);
  if (!(await verifyPassword(String(req.body?.password || ''), u.password_hash))) throw bad('invalid_credentials');
  run('UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?', req.user.id);
  audit(req, 'auth.2fa_disabled', 'user', req.user.id);
  res.json({ ok: true });
}));

export default r;

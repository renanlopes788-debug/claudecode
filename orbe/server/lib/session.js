import { config } from '../config.js';
import { one, run } from '../db.js';
import { addDays, now, randomToken, sha256, HttpError } from './util.js';

export const COOKIE = 'orbe_sid';

const cookieOpts = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: config.isProd,
  path: '/',
  maxAge: config.sessionDays * 864e5,
});

export function createSession(res, req, userId, { mfaPending = false } = {}) {
  const token = randomToken();
  run(
    'INSERT INTO sessions (id, user_id, mfa_pending, ip, user_agent, expires_at) VALUES (?,?,?,?,?,?)',
    sha256(token), userId, mfaPending ? 1 : 0, req.ip, String(req.get('user-agent') || '').slice(0, 200),
    addDays(now(), mfaPending ? 0.01 : config.sessionDays)
  );
  res.cookie(COOKIE, token, cookieOpts());
  return token;
}

export function destroySession(req, res) {
  const token = req.cookies?.[COOKIE];
  if (token) run('DELETE FROM sessions WHERE id = ?', sha256(token));
  res.clearCookie(COOKIE, { ...cookieOpts(), maxAge: undefined });
}

/** Loads req.user (and req.session) from the session cookie. */
export function loadSession(req, _res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) return next();
  const s = one(
    `SELECT s.id sid, s.mfa_pending, s.expires_at, u.id, u.email, u.role, u.name, u.locale,
            u.email_verified_at, u.totp_enabled, u.deleted_at
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?`,
    sha256(token)
  );
  if (!s || s.expires_at < now() || s.deleted_at) return next();
  req.session = { id: s.sid, mfaPending: !!s.mfa_pending };
  if (!s.mfa_pending) {
    req.user = {
      id: s.id, email: s.email, role: s.role, name: s.name, locale: s.locale,
      verified: !!s.email_verified_at, totp: !!s.totp_enabled,
    };
  } else {
    req.pendingUserId = s.id;
  }
  next();
}

/** requireAuth() or requireAuth('hr','admin') — role-based access control. */
export const requireAuth = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, 'unauthenticated'));
  if (roles.length && !roles.includes(req.user.role)) return next(new HttpError(403, 'forbidden'));
  next();
};

export const requireVerified = (req, _res, next) => {
  if (!req.user?.verified) return next(new HttpError(403, 'email_not_verified'));
  next();
};

/**
 * CSRF defence: state-changing requests must carry a custom header. Browsers cannot add it
 * cross-site without a CORS preflight, which this API never grants. Cookies are SameSite=Lax too.
 */
export function csrf(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.path.startsWith('/public/')) return next();
  if (req.get('x-orbe-csrf') !== '1') return next(new HttpError(403, 'csrf'));
  next();
}

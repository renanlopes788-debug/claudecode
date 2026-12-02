import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEYLEN = 64;

/** scrypt (memory-hard KDF, built into Node/OpenSSL). Format: scrypt$N$r$p$salt$hash */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password.normalize('NFKC'), salt, KEYLEN, PARAMS);
  return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), hash.toString('base64')].join('$');
}

export async function verifyPassword(password, stored) {
  const [alg, N, r, p, salt, hash] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = await scrypt(password.normalize('NFKC'), Buffer.from(salt, 'base64'), expected.length, {
    N: Number(N), r: Number(r), p: Number(p), maxmem: PARAMS.maxmem,
  });
  return crypto.timingSafeEqual(expected, actual);
}

const COMMON = new Set(['password', 'password1', '123456789', '1234567890', 'qwertyuiop', 'palavrapasse', 'motdepasse', 'orbe12345', 'iloveyou12', 'welcome123']);

/** NIST 800-63B style: length over composition rules, block common/contextual passwords. */
export function passwordProblem(password, { email = '', name = '' } = {}) {
  if (typeof password !== 'string' || password.length < 10) return 'password_too_short';
  if (password.length > 200) return 'password_too_long';
  const lower = password.toLowerCase();
  if (COMMON.has(lower)) return 'password_common';
  const local = email.split('@')[0]?.toLowerCase();
  if (local && local.length > 3 && lower.includes(local)) return 'password_contains_email';
  if (name && name.length > 3 && lower.includes(name.toLowerCase().split(' ')[0])) return 'password_contains_name';
  if (/^(.)\1+$/.test(password)) return 'password_common';
  return null;
}

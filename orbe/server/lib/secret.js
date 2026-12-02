import crypto from 'node:crypto';
import { one, run } from '../db.js';

/** App secret for HMAC-signed links (unsubscribe). From APP_SECRET, else generated once and stored. */
let cached;
export function appSecret() {
  if (cached) return cached;
  if (process.env.APP_SECRET) return (cached = process.env.APP_SECRET);
  let row = one("SELECT value FROM settings WHERE key = 'app_secret'");
  if (!row) {
    run("INSERT INTO settings (key, value) VALUES ('app_secret', ?)", crypto.randomBytes(32).toString('hex'));
    row = one("SELECT value FROM settings WHERE key = 'app_secret'");
  }
  return (cached = row.value);
}

export const sign = (value) => {
  const mac = crypto.createHmac('sha256', appSecret()).update(value).digest('base64url').slice(0, 32);
  return `${Buffer.from(value).toString('base64url')}.${mac}`;
};
export const unsign = (token) => {
  const [b, mac] = String(token || '').split('.');
  if (!b || !mac) return null;
  const value = Buffer.from(b, 'base64url').toString();
  const expected = crypto.createHmac('sha256', appSecret()).update(value).digest('base64url').slice(0, 32);
  if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  return value;
};
export const resetSecretCache = () => { cached = undefined; };

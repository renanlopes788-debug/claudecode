import crypto from 'node:crypto';

export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
export const addDays = (d, n) => new Date(new Date(d).getTime() + n * 864e5).toISOString();
export const today = () => new Date().toISOString().slice(0, 10);
export const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');

export const parseJson = (s, fallback) => {
  if (s == null) return fallback;
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
};

/** Throwable HTTP error */
export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message || code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
export const bad = (code, details) => new HttpError(400, code, code, details);
export const notFound = (code = 'not_found') => new HttpError(404, code);
export const forbidden = (code = 'forbidden') => new HttpError(403, code);

/** Wrap async route handlers so errors reach the error middleware. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* Tiny schema validation (keeps dependencies minimal) ------------------ */
const isEmail = (v) => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/**
 * validate(body, { field: rule }) — rule: { type, required, max, min, enum, of, email }
 * Returns a clean object containing only declared fields; throws 400 with per-field errors.
 */
export function validate(body, schema) {
  const out = {};
  const errors = {};
  for (const [k, r] of Object.entries(schema)) {
    let v = body?.[k];
    if (v === undefined || v === null || v === '') {
      if (r.required) errors[k] = 'required';
      else if (k in (body || {})) out[k] = r.type === 'array' ? [] : null;
      continue;
    }
    switch (r.type) {
      case 'string':
        if (typeof v !== 'string') { errors[k] = 'type'; break; }
        v = v.trim();
        if (r.max && v.length > r.max) errors[k] = 'too_long';
        else if (r.min && v.length < r.min) errors[k] = 'too_short';
        else if (r.email && !isEmail(v)) errors[k] = 'email';
        else if (r.enum && !r.enum.includes(v)) errors[k] = 'enum';
        else if (r.pattern && !r.pattern.test(v)) errors[k] = 'format';
        else out[k] = v;
        break;
      case 'number': {
        const n = Number(v);
        if (!Number.isFinite(n)) errors[k] = 'type';
        else if (r.min != null && n < r.min) errors[k] = 'min';
        else if (r.max != null && n > r.max) errors[k] = 'max';
        else out[k] = r.int ? Math.round(n) : n;
        break;
      }
      case 'boolean':
        out[k] = v === true || v === 'true' || v === 1 || v === '1';
        break;
      case 'date':
        if (typeof v !== 'string' || Number.isNaN(Date.parse(v))) errors[k] = 'date';
        else out[k] = v.slice(0, 10);
        break;
      case 'array':
        if (!Array.isArray(v)) { errors[k] = 'type'; break; }
        if (r.max && v.length > r.max) { errors[k] = 'too_many'; break; }
        if (r.of === 'string') {
          const arr = v.filter((x) => typeof x === 'string').map((x) => x.trim()).filter(Boolean).slice(0, r.max || 50);
          if (r.enum && arr.some((x) => !r.enum.includes(x))) errors[k] = 'enum';
          else out[k] = [...new Set(arr)].map((x) => x.slice(0, r.itemMax || 80));
        } else out[k] = v;
        break;
      default:
        out[k] = v;
    }
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'validation', 'validation', errors);
  return out;
}

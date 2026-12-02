import { STATIC_PREVIEW } from '../lib/router.js';

/** Fetch wrapper for the ORBE API: JSON, CSRF header, typed errors. */
export class ApiError extends Error {
  constructor(status, code, details) {
    super(code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/* Static preview: the API runs in the browser (src/demo/backend.js) on demo data. */
let demo = null;
const loadDemo = () => import('../demo/backend.js').then((m) => (demo = m));
export const demoReady = STATIC_PREVIEW ? loadDemo() : Promise.resolve(null);
export const getDemo = () => demo;

export async function api(path, { method = 'GET', body, form, signal } = {}) {
  if (STATIC_PREVIEW) {
    const d = demo || (await demoReady);
    try {
      return await d.handle(method, path, body, form);
    } catch (e) {
      throw new ApiError(e.status || 500, e.code || 'server_error', e.details);
    }
  }
  const headers = { 'x-orbe-csrf': '1' };
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['content-type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`/api${path}`, { method, headers, body: payload, credentials: 'same-origin', signal });
  const type = res.headers.get('content-type') || '';
  const data = type.includes('json') ? await res.json() : await res.text();
  if (!res.ok) throw new ApiError(res.status, data?.error || 'server_error', data?.details);
  return data;
}
api.get = (p, o) => api(p, o);
api.post = (p, body) => api(p, { method: 'POST', body });
api.put = (p, body) => api(p, { method: 'PUT', body });
api.patch = (p, body) => api(p, { method: 'PATCH', body });
api.del = (p) => api(p, { method: 'DELETE' });
api.upload = (p, form) => api(p, { method: 'POST', form });

/** URL for a file the UI links or embeds directly (photos, PDFs). In the demo it resolves locally. */
export const fileUrl = (path) => (STATIC_PREVIEW ? demo?.assetUrl(path) || '' : path);

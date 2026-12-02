import { openDb } from '../server/db.js';
import { createApp } from '../server/app.js';
import { loadContent } from '../server/services/learning.js';
import { config } from '../server/config.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Boots a fresh app on an in-memory database and a temp storage dir. */
export async function boot({ seedData = false } = {}) {
  config.dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbe-test-'));
  openDb(':memory:');
  const { resetSecretCache } = await import('../server/lib/secret.js');
  resetSecretCache();
  loadContent();
  let ids = null;
  if (seedData) {
    const { seed } = await import('../server/seed.js');
    ids = await seed({ withMaterials: false });
  }
  const server = createApp().listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, server, ids, close: () => server.close() };
}

/** Minimal cookie-keeping client. */
export function client(base) {
  let cookie = '';
  const call = async (method, url, body, { csrf = true, raw = false, form } = {}) => {
    const headers = {};
    if (cookie) headers.cookie = cookie;
    if (csrf) headers['x-orbe-csrf'] = '1';
    let payload;
    if (form) payload = form;
    else if (body !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const res = await fetch(base + url, { method, headers, body: payload, redirect: 'manual' });
    const set = res.headers.getSetCookie?.() || [];
    for (const c of set) {
      const [pair] = c.split(';');
      if (pair.startsWith('orbe_sid=')) cookie = pair.endsWith('=') ? '' : pair;
    }
    if (raw) return res;
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch { json = text; }
    return { status: res.status, body: json };
  };
  return {
    get: (u, o) => call('GET', u, undefined, o),
    post: (u, b, o) => call('POST', u, b, o),
    put: (u, b, o) => call('PUT', u, b, o),
    patch: (u, b, o) => call('PATCH', u, b, o),
    del: (u, o) => call('DELETE', u, undefined, o),
  };
}

export const PASSWORD = 'OrbeDemo#2026';

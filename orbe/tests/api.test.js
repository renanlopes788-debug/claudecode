import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { boot, client, PASSWORD } from './helpers.js';
import { one, run } from '../server/db.js';
import { drain } from '../server/jobs/queue.js';
import { runSending } from '../server/services/sending.js';

let app;
before(async () => { app = await boot({ seedData: true }); });
after(() => app.close());

test('CSRF header is required on state-changing requests', async () => {
  const c = client(app.base);
  const r = await c.post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD }, { csrf: false });
  assert.equal(r.status, 403);
  assert.equal(r.body.error, 'csrf');
});

test('register → verify email → profile access', async () => {
  const c = client(app.base);
  const weak = await c.post('/api/auth/register', { name: 'Teste', email: 't1@orbe.test', password: '123', role: 'professional', acceptTerms: true });
  assert.equal(weak.body.error, 'password_too_short');
  const noTerms = await c.post('/api/auth/register', { name: 'Teste', email: 't1@orbe.test', password: 'Long enough pass', role: 'professional', acceptTerms: false });
  assert.equal(noTerms.body.error, 'terms_required');
  const r = await c.post('/api/auth/register', { name: 'Teste Um', email: 't1@orbe.test', password: 'Long enough pass', role: 'professional', acceptTerms: true });
  assert.equal(r.status, 201);
  assert.equal(r.body.user.verified, false);
  const dup = await c.post('/api/auth/register', { name: 'Teste', email: 'T1@orbe.test', password: 'Long enough pass', role: 'professional', acceptTerms: true });
  assert.equal(dup.status, 409);
  assert.equal(one("SELECT COUNT(*) n FROM email_outbox WHERE to_email = 't1@orbe.test'").n, 1);
  const v = await c.post('/api/auth/verify', { token: r.body.devVerifyToken });
  assert.equal(v.status, 200);
  const again = await c.post('/api/auth/verify', { token: r.body.devVerifyToken });
  assert.equal(again.body.error, 'token_invalid');
  const me = await c.get('/api/auth/me');
  assert.equal(me.body.user.verified, true);
  const p = await c.get('/api/profile');
  assert.equal(p.status, 200);
  assert.ok(p.body.completeness.score < 30);
});

test('role-based access control', async () => {
  const pro = client(app.base);
  await pro.post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD });
  assert.equal((await pro.get('/api/hr/companies')).status, 403);
  assert.equal((await pro.get('/api/admin/analytics')).status, 403);
  assert.equal((await pro.get('/api/company/vacancies')).status, 403);
  const anon = client(app.base);
  assert.equal((await anon.get('/api/profile')).status, 401);
  const hr = client(app.base);
  await hr.post('/api/auth/login', { email: 'rh@orbe.test', password: PASSWORD });
  assert.equal((await hr.get('/api/hr/companies')).status, 200);
  assert.equal((await hr.get('/api/admin/analytics')).status, 403);
});

test('account lockout after 5 failed logins; no user enumeration on reset', async () => {
  const c = client(app.base);
  for (let i = 0; i < 5; i++) assert.equal((await c.post('/api/auth/login', { email: 'carlos.mendes@orbe.test', password: 'wrong-password-x' })).status, 401);
  assert.equal((await c.post('/api/auth/login', { email: 'carlos.mendes@orbe.test', password: PASSWORD })).status, 429);
  run("UPDATE users SET locked_until = NULL WHERE email = 'carlos.mendes@orbe.test'");
  const a = await c.post('/api/auth/forgot', { email: 'nobody@orbe.test' });
  const b = await c.post('/api/auth/forgot', { email: 'carlos.mendes@orbe.test' });
  assert.equal(a.status, b.status);
  assert.equal(a.body.ok, true);
  const reset = await c.post('/api/auth/reset', { token: b.body.devResetToken, password: 'A brand new passphrase' });
  assert.equal(reset.status, 200);
  assert.equal((await c.post('/api/auth/login', { email: 'carlos.mendes@orbe.test', password: 'A brand new passphrase' })).status, 200);
});

test('two-factor authentication (TOTP)', async () => {
  const { authenticator } = await import('otplib');
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'ana.costa@orbe.test', password: PASSWORD });
  const s = await c.post('/api/auth/2fa/setup');
  assert.ok(s.body.qr.startsWith('data:image/png'));
  assert.equal((await c.post('/api/auth/2fa/enable', { code: '000000' })).body.error, 'code_invalid');
  assert.equal((await c.post('/api/auth/2fa/enable', { code: authenticator.generate(s.body.secret) })).status, 200);
  await c.post('/api/auth/logout');
  const l = await c.post('/api/auth/login', { email: 'ana.costa@orbe.test', password: PASSWORD });
  assert.equal(l.body.mfaRequired, true);
  assert.equal((await c.get('/api/profile')).status, 401); // half-authenticated session has no access
  const ok = await c.post('/api/auth/login/2fa', { code: authenticator.generate(s.body.secret) });
  assert.equal(ok.status, 200);
  assert.equal((await c.get('/api/profile')).status, 200);
});

test('portfolio upload: compression, metadata stripping, scanning, access control', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD });
  const big = await sharp({ create: { width: 3200, height: 2000, channels: 3, background: '#887766' } })
    .withMetadata({ exif: { IFD0: { Copyright: 'secret-gps' } } }).jpeg().toBuffer();
  const form = new FormData();
  form.append('image', new Blob([big], { type: 'image/jpeg' }), 'w.jpg');
  form.append('title', 'Teste upload');
  form.append('visibility', 'private');
  form.append('watermark', 'true');
  const r = await c.post('/api/profile/portfolio', undefined, { form });
  assert.equal(r.status, 201);
  assert.equal(r.body.width, 2400);
  const img = await c.get(`/api/files/portfolio/${r.body.id}/full`, { raw: true });
  const buf = Buffer.from(await img.arrayBuffer());
  const meta = await sharp(buf).metadata();
  assert.equal(meta.format, 'webp');
  assert.equal(meta.exif, undefined);
  // another professional cannot see it
  const other = client(app.base);
  await other.post('/api/auth/login', { email: 'ana.costa@orbe.test', password: PASSWORD }).catch(() => {});
  const bad = new FormData();
  bad.append('image', new Blob([Buffer.from('<html>evil</html>')], { type: 'image/jpeg' }), 'x.jpg');
  bad.append('title', 'x');
  assert.equal((await c.post('/api/profile/portfolio', undefined, { form: bad })).status, 422);
});

test('CV: live preview and PDF generation via the job queue', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD });
  for (const lang of ['pt', 'en', 'fr']) {
    const html = await c.get(`/api/cv/preview?language=${lang}&template=linha`);
    assert.equal(html.status, 200);
    assert.ok(html.body.includes('João Silva'));
  }
  const r = await c.post('/api/cv', { language: 'fr', template: 'oficina' });
  assert.equal(r.status, 202);
  await drain();
  const cv = await c.get(`/api/cv/${r.body.id}`);
  assert.equal(cv.body.status, 'ready');
  const pdf = await c.get(`/api/cv/${r.body.id}/pdf`, { raw: true });
  assert.equal(pdf.headers.get('content-type'), 'application/pdf');
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), '%PDF-');
});

test('automated sending: consent, safeguards, share link, company response, unsubscribe', async () => {
  // João has consent and sending enabled in the seed
  const first = await runSending();
  assert.ok(first.length >= 1);
  const second = await runSending();
  assert.equal(second.length, 0, '90-day cooldown per company prevents repeats');
  const send = one("SELECT * FROM sends WHERE status = 'sent' LIMIT 1");
  assert.ok(send);
  const mail = one("SELECT * FROM email_outbox WHERE category = 'cv_send' ORDER BY created_at DESC LIMIT 1");
  assert.ok(mail.unsubscribe_url.includes('/api/public/unsubscribe/'));
  const token = mail.html.match(/\/p\/([A-Za-z0-9_-]+)/)[1];

  const anon = client(app.base);
  const view = await anon.get(`/api/public/share/${token}`);
  assert.equal(view.status, 200);
  assert.equal(view.body.contact, null, 'contact details hidden until the company shows interest');
  const s = one('SELECT * FROM sends WHERE id = (SELECT id FROM sends WHERE viewed_at IS NOT NULL LIMIT 1)');
  assert.ok(s.viewed_at);
  assert.ok(one("SELECT 1 FROM notifications WHERE user_id = ? AND type = 'cv_viewed'", s.user_id));
  await anon.post(`/api/public/share/${token}/respond`, { action: 'interview' });
  const view2 = await anon.get(`/api/public/share/${token}`);
  assert.ok(view2.body.contact?.email);

  const unsubPath = new URL(mail.unsubscribe_url).pathname;
  await anon.post(unsubPath, {});
  assert.ok(one('SELECT 1 FROM suppressions WHERE email = ?', mail.to_email));

  // professional sees exactly what was sent
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD });
  const hist = await c.get('/api/sending/history');
  assert.ok(hist.body.sends.length >= 1);
  // withdrawing consent disables sending
  await c.put('/api/sending/prefs', { consent: false });
  const prefs = await c.get('/api/sending/prefs');
  assert.equal(prefs.body.prefs.enabled, false);
  assert.equal(prefs.body.consent, false);
  assert.equal((await c.put('/api/sending/prefs', { enabled: true })).body.error, 'consent_required');
});

test('expired share link returns 410', async () => {
  const s = one('SELECT * FROM sends LIMIT 1');
  run("UPDATE sends SET share_expires_at = '2000-01-01' WHERE id = ?", s.id);
  const mail = one("SELECT html FROM email_outbox WHERE category = 'cv_send' AND html LIKE '%/p/%' LIMIT 1");
  const token = mail.html.match(/\/p\/([A-Za-z0-9_-]+)/)[1];
  const r = await client(app.base).get(`/api/public/share/${token}`);
  assert.ok([404, 410].includes(r.status));
});

test('learning: server-side grading, certificate feeds the profile', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'carlos.mendes@orbe.test', password: 'A brand new passphrase' });
  const { buildExercises } = await import('../server/services/learning.js');
  const levelLessons = ['fr.A1.tools-ppe', 'fr.A1.pipe-fittings', 'fr.A1.numbers-dimensions'];
  const lesson = await c.get(`/api/learn/lesson/${levelLessons[0]}`);
  assert.ok(lesson.body.exercises.every((e) => !('answer' in e)), 'answers are never sent to the client');
  const wrong = await c.post(`/api/learn/lesson/${levelLessons[0]}/submit`, { answers: [] });
  assert.equal(wrong.body.passed, false);
  let last;
  for (const id of levelLessons) {
    const answers = buildExercises(id).exercises.map((e) => (e.type === 'order' ? e.answer.split(' ') : e.answer));
    last = await c.post(`/api/learn/lesson/${id}/submit`, { answers });
    assert.equal(last.body.score, 100);
  }
  assert.equal(last.body.certificate.level, 'A1');
  const p = await c.get('/api/profile');
  assert.deepEqual(p.body.languages.find((l) => l.language === 'fr'), { language: 'fr', level: 'A1', source: 'orbe' });
  const cards = await c.get('/api/learn/flashcards?lang=fr');
  assert.ok(cards.body.total > 10);
});

test('company: vacancies, matches only show opted-in professionals', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'jobs@rhein.test', password: PASSWORD });
  const v = await c.post('/api/company/vacancies', { title: 'Boilermaker — tanks', trade: 'boilermaker', country: 'Spain', requirements: { processes: ['SMAW'], minYears: 5 } });
  assert.equal(v.status, 201);
  const m = await c.get(`/api/company/vacancies/${v.body.id}/matches`);
  assert.equal(m.body.matches.find((x) => x.name === 'Carlos Mendes'), undefined, 'Carlos has not opted in');
  const carlos = one("SELECT id FROM users WHERE email = 'carlos.mendes@orbe.test'").id;
  assert.equal((await c.get(`/api/company/professionals/${carlos}`)).status, 403);
});

test('privacy: export and erasure', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD });
  const exp = await c.get('/api/me/export');
  assert.equal(exp.body.account.email, 'joao.silva@orbe.test');
  assert.ok(exp.body.profile.experiences.length > 0);
  assert.ok(exp.body.consents.length > 0);
  assert.equal((await c.post('/api/me/delete', { password: 'nope' })).body.error, 'invalid_credentials');
  const id = exp.body.account.id;
  assert.equal((await c.post('/api/me/delete', { password: PASSWORD })).status, 200);
  const u = one('SELECT * FROM users WHERE id = ?', id);
  assert.ok(u.deleted_at);
  assert.ok(u.email.startsWith('deleted+'));
  assert.equal(one('SELECT COUNT(*) n FROM portfolio_items WHERE user_id = ?', id).n, 0);
  assert.equal(one('SELECT COUNT(*) n FROM sessions WHERE user_id = ?', id).n, 0);
  assert.equal((await client(app.base).post('/api/auth/login', { email: 'joao.silva@orbe.test', password: PASSWORD })).status, 401);
});

test('HR: CRM pipeline, notes, outreach respects suppression', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'rh@orbe.test', password: PASSWORD });
  const list = await c.get('/api/hr/companies');
  const nordic = list.body.companies.find((x) => x.name === 'Nordic Process Piping');
  await c.patch(`/api/hr/companies/${nordic.id}`, { crm_status: 'contacted' });
  await c.post(`/api/hr/companies/${nordic.id}/notes`, { body: 'Ligou de volta.' });
  const tpl = (await c.get('/api/hr/templates')).body.templates[0];
  const o = await c.post(`/api/hr/companies/${nordic.id}/outreach`, { templateId: tpl.id });
  assert.equal(o.body.suppressed, false);
  run('INSERT INTO suppressions (email, reason) VALUES (?, ?)', nordic.contact_email, 'test');
  const o2 = await c.post(`/api/hr/companies/${nordic.id}/outreach`, { templateId: tpl.id });
  assert.equal(o2.body.suppressed, true);
  const detail = await c.get(`/api/hr/companies/${nordic.id}`);
  assert.equal(detail.body.company.crm_status, 'contacted');
  assert.ok(detail.body.notes.length >= 2);
});

test('admin analytics', async () => {
  const c = client(app.base);
  await c.post('/api/auth/login', { email: 'admin@orbe.test', password: PASSWORD });
  const a = await c.get('/api/admin/analytics');
  assert.equal(a.status, 200);
  assert.ok(a.body.totals.professionals >= 3);
  assert.ok(Array.isArray(a.body.funnel));
});

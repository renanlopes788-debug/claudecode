/**
 * Builds the data snapshot for the in-browser demo (static preview):
 * runs the real seed + one automated sending round on a temporary database,
 * then writes src/demo/seed.json and copies the library PDFs to .demo-files/.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.NODE_ENV = 'test';
process.env.QUIET_JOBS = '1';
const { config } = await import('../server/config.js');
config.dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'orbe-demo-'));
config.appUrl = 'https://demo.orbe';
const { openDb, all } = await import('../server/db.js');
openDb(':memory:');
const { loadContent } = await import('../server/services/learning.js');
loadContent();
const { seed } = await import('../server/seed.js');
await seed({ withMaterials: true });
const { runSending } = await import('../server/services/sending.js');
const sent = await runSending();
const { drain } = await import('../server/jobs/queue.js');
await drain(200);

const J = (rows, cols) => rows.map((r) => { const o = { ...r }; for (const c of cols) if (typeof o[c] === 'string') { try { o[c] = JSON.parse(o[c]); } catch { /* keep */ } } return o; });
const tokens = Object.fromEntries(sent.map((s) => [s.id, s.token]));
const photoNames = {
  'Raiz GTAW em P91, posição 6G': 'welder-tig',
  'Skid de processo em inox': 'piping-stainless',
  'Componente de caldeiraria pesada': 'heavy-fabrication',
  'Montagem em campo de linha 12″': 'pipe-handling',
};
const outDir = path.resolve('.demo-files');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const materials = J(all('SELECT * FROM materials ORDER BY created_at'), ['title', 'description']);
for (const m of materials) {
  const f = all('SELECT f.storage_key FROM material_versions v JOIN files f ON f.id = v.file_id WHERE v.material_id = ?', m.id)[0];
  fs.copyFileSync(path.join(config.dataDir, 'storage', f.storage_key), path.join(outDir, `${m.slug}.pdf`));
}
const snapshot = {
  generatedAt: new Date().toISOString(),
  users: all('SELECT id, email, role, name, locale, email_verified_at, created_at FROM users').map((u) => ({ ...u, demo: true, totp_enabled: 0 })),
  profiles: J(all('SELECT * FROM profiles'), ['materials', 'welding_processes', 'welding_positions', 'standards', 'mobility_countries']).map((p) => ({ ...p, travel: !!p.travel, relocation: !!p.relocation })),
  experiences: J(all('SELECT * FROM experiences'), ['tags']),
  certifications: all('SELECT * FROM certifications'),
  profile_languages: all('SELECT * FROM profile_languages'),
  portfolio_items: all('SELECT id, user_id, title, description, material, size, location, work_date, visibility, width, height, sort, created_at FROM portfolio_items').map((p) => ({ ...p, img: photoNames[p.title] || 'welder-tig' })),
  documents: [],
  companies: all('SELECT * FROM companies'),
  vacancies: J(all('SELECT * FROM vacancies'), ['requirements']),
  sending_prefs: J(all('SELECT * FROM sending_prefs'), ['sectors', 'countries', 'blocked_companies']).map((p) => ({ ...p, enabled: !!p.enabled, paused: !!p.paused })),
  consents: all('SELECT * FROM consents'),
  cvs: J(all("SELECT id, user_id, language, template, vacancy_id, data, status, created_at FROM cvs"), ['data']),
  sends: J(all('SELECT * FROM sends'), ['reasons']).map((s) => ({ ...s, share_token: tokens[s.id] || s.share_token })),
  placements: all('SELECT * FROM placements'),
  notifications: J(all('SELECT * FROM notifications'), ['payload']),
  crm_notes: all('SELECT * FROM crm_notes'),
  crm_tasks: all('SELECT * FROM crm_tasks'),
  outreach_templates: all('SELECT * FROM outreach_templates'),
  lesson_progress: all('SELECT * FROM lesson_progress'),
  flashcards: all('SELECT * FROM flashcards'),
  activity: all('SELECT * FROM activity'),
  certificates: all('SELECT * FROM certificates'),
  materials: materials.map((m) => ({ ...m, downloads: 0 })),
  bookmarks: [],
  subscriptions: all('SELECT * FROM subscriptions'),
  email_outbox: all("SELECT id, to_email, subject, html, category, status, created_at FROM email_outbox WHERE category != 'transactional'"),
  suppressions: [],
  audit_log: all('SELECT * FROM audit_log ORDER BY id DESC LIMIT 50'),
};
fs.writeFileSync('src/demo/seed.json', JSON.stringify(snapshot));
console.log(`demo snapshot: ${snapshot.users.length} users, ${snapshot.sends.length} sends, ${materials.length} PDFs → .demo-files/`);

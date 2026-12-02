import { config } from './config.js';
import { openDb } from './db.js';
import { createApp } from './app.js';
import { loadContent } from './services/learning.js';
import { ensureScheduled, startWorker } from './jobs/queue.js';
import { seed, DEMO_PASSWORD } from './seed.js';

openDb();
const langs = loadContent();
if (process.env.SEED !== 'off') {
  const seeded = await seed();
  if (seeded) console.log(`\n  Demo data created. Accounts (password ${DEMO_PASSWORD}):\n   professional joao.silva@orbe.test · company recrutement@normandie.test · HR rh@orbe.test · admin admin@orbe.test\n`);
}

const app = createApp();
app.listen(config.port, () => {
  console.log(`  ORBE API on http://localhost:${config.port}  ·  learning packs: ${langs.join(', ')}`);
});

if (config.worker) {
  startWorker();
  ensureScheduled('sending.run', config.isProd ? 15 * 60 * 1000 : 60 * 1000);
  ensureScheduled('certs.expiry', 24 * 60 * 60 * 1000);
}

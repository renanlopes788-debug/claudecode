import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = process.env;

export const config = {
  env: env.NODE_ENV || 'development',
  port: Number(env.PORT || 8787),
  // Render sets RENDER_EXTERNAL_URL automatically.
  appUrl: env.APP_URL || env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
  dataDir: path.resolve(ROOT, env.DATA_DIR || 'data'),
  dbFile: env.DB_FILE || '', // defaults to <dataDir>/orbe.db; ':memory:' in tests
  sessionDays: Number(env.SESSION_DAYS || 14),
  mail: {
    from: env.MAIL_FROM || 'ORBE <no-reply@orbe.pt>',
    // 'outbox' stores messages in the DB and shows them at /dev/mail (development).
    // Production: plug an SMTP/API provider in server/services/mailer.js (verified domain, SPF/DKIM/DMARC).
    transport: env.MAIL_TRANSPORT || 'outbox',
  },
  sending: {
    perCompanyPerDay: Number(env.SEND_PER_COMPANY_PER_DAY || 10),
    globalPerHour: Number(env.SEND_GLOBAL_PER_HOUR || 200),
    resendCooldownDays: 90,
    shareLinkDays: 30,
  },
  uploads: {
    maxImageBytes: 15 * 1024 * 1024,
    maxDocBytes: 20 * 1024 * 1024,
    maxAudioBytes: 10 * 1024 * 1024,
  },
  worker: env.WORKER !== 'off', // run the job worker inside the API process
  root: ROOT,
};
config.isProd = config.env === 'production';
// Demo deployment for testing: shows email links on screen (no real email is sent) and seeds demo accounts.
// Never enable on a real production deployment.
config.demo = env.DEMO_MODE === '1';
config.exposeDevTokens = !config.isProd || config.demo;
config.isTest = config.env === 'test';

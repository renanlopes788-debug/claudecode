import { all, one, run } from '../db.js';
import { now } from '../lib/util.js';

/**
 * Durable job queue on the relational DB (jobs survive restarts; at-least-once delivery,
 * exponential backoff). Handlers are idempotent. Swap for BullMQ/SQS when scaling out.
 */
const handlers = new Map();
export const registerJob = (type, fn) => handlers.set(type, fn);

export function enqueue(type, payload = {}, { runAt, maxAttempts = 5 } = {}) {
  const r = run(
    'INSERT INTO job_queue (type, payload, run_at, max_attempts) VALUES (?,?,?,?)',
    type, JSON.stringify(payload), runAt || now(), maxAttempts
  );
  return Number(r.lastInsertRowid);
}

function claim() {
  return one(
    `UPDATE job_queue SET status = 'running', locked_at = ?, attempts = attempts + 1
      WHERE id = (SELECT id FROM job_queue WHERE status = 'queued' AND run_at <= ? ORDER BY run_at LIMIT 1)
      RETURNING *`,
    now(), now()
  );
}

/** Runs ready jobs until none are left (or `limit` reached). Returns the number processed. */
export async function drain(limit = 50) {
  let n = 0;
  for (let job = claim(); job && n < limit; job = claim(), n++) {
    const fn = handlers.get(job.type);
    try {
      if (!fn) throw new Error(`no handler for ${job.type}`);
      await fn(JSON.parse(job.payload), job);
      run("UPDATE job_queue SET status = 'done', last_error = NULL WHERE id = ?", job.id);
    } catch (e) {
      const failed = job.attempts >= job.max_attempts;
      const delay = Math.min(3600, 2 ** job.attempts * 15) * 1000;
      run(
        'UPDATE job_queue SET status = ?, last_error = ?, run_at = ? WHERE id = ?',
        failed ? 'failed' : 'queued', String(e?.stack || e).slice(0, 2000),
        new Date(Date.now() + delay).toISOString(), job.id
      );
      if (!process.env.QUIET_JOBS) console.error(`[job ${job.type}#${job.id}]`, e?.message || e);
    }
  }
  return n;
}

/** Periodic tasks: enqueue `type` if no pending one exists. */
export function ensureScheduled(type, everyMs) {
  const tick = () => {
    const pending = one("SELECT id FROM job_queue WHERE type = ? AND status IN ('queued','running')", type);
    if (!pending) enqueue(type, {}, { maxAttempts: 1 });
  };
  tick();
  return setInterval(tick, everyMs);
}

export function startWorker({ intervalMs = 1000 } = {}) {
  let busy = false;
  // recover jobs left "running" by a crash
  run("UPDATE job_queue SET status = 'queued' WHERE status = 'running'");
  const t = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      await drain();
    } finally {
      busy = false;
    }
  }, intervalMs);
  return () => clearInterval(t);
}

export const queueStats = () =>
  all('SELECT type, status, COUNT(*) n FROM job_queue GROUP BY type, status ORDER BY type');

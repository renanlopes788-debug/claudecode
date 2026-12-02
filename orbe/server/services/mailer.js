import { config } from '../config.js';
import { one, run } from '../db.js';
import { now, uid } from '../lib/util.js';
import { enqueue, registerJob } from '../jobs/queue.js';

/**
 * Email delivery. Messages are written to the outbox and delivered by a background job.
 * Bulk categories (cv_send, outreach) honour the suppression list and carry a one-click
 * unsubscribe link (RFC 8058 List-Unsubscribe). Transactional mail (verification, reset) does not.
 */
export function sendMail({ to, subject, html, text, category = 'transactional', unsubscribeUrl = null }) {
  const id = uid();
  const suppressed = category !== 'transactional' && one('SELECT 1 FROM suppressions WHERE email = ?', to);
  run(
    'INSERT INTO email_outbox (id, to_email, subject, html, text, category, unsubscribe_url, status) VALUES (?,?,?,?,?,?,?,?)',
    id, to, subject, html, text, category, unsubscribeUrl, suppressed ? 'suppressed' : 'queued'
  );
  if (!suppressed) enqueue('email.deliver', { id });
  return { id, suppressed: !!suppressed };
}

registerJob('email.deliver', async ({ id }) => {
  const m = one('SELECT * FROM email_outbox WHERE id = ?', id);
  if (!m || m.status !== 'queued') return;
  if (config.mail.transport === 'outbox') {
    // Development: the message stays in the outbox, readable at /dev/mail.
    if (!config.isTest) console.log(`✉  ${m.to_email} — ${m.subject}`);
  } else {
    throw new Error(`mail transport "${config.mail.transport}" not configured`);
  }
  run("UPDATE email_outbox SET status = 'sent', sent_at = ? WHERE id = ?", now(), id);
});

export { layout } from './email-layout.js';

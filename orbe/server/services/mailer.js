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

/* Editorial email layout ------------------------------------------------ */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function layout({ heading, paragraphs = [], cta, footer, unsubscribeUrl }) {
  const p = paragraphs.map((t) => `<p style="margin:0 0 16px;font:16px/1.6 Helvetica,Arial,sans-serif;color:#3b362f">${esc(t)}</p>`).join('');
  const button = cta
    ? `<p style="margin:28px 0"><a href="${esc(cta.url)}" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#0e0d0b;color:#f5f1ea;text-decoration:none;font:500 15px Helvetica,Arial,sans-serif">${esc(cta.label)} →</a></p>`
    : '';
  const unsub = unsubscribeUrl
    ? `<p style="margin:8px 0 0"><a href="${esc(unsubscribeUrl)}" style="color:#6d665c">Unsubscribe / Anular subscrição</a></p>`
    : '';
  const html = `<!doctype html><html><body style="margin:0;background:#ebe4d7">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#f5f1ea">
<tr><td style="padding:40px 40px 8px;font:500 11px Helvetica,Arial,sans-serif;letter-spacing:.18em;color:#0b1f44">O R B E</td></tr>
<tr><td style="padding:8px 40px 32px">
<h1 style="margin:0 0 24px;font:300 34px/1.1 Georgia,'Times New Roman',serif;color:#0e0d0b">${esc(heading)}</h1>${p}${button}</td></tr>
<tr><td style="padding:24px 40px 36px;border-top:1px solid #d8ccb7;font:12px/1.6 Helvetica,Arial,sans-serif;color:#6d665c">${esc(footer || 'ORBE · Lisboa, Portugal')}${unsub}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [heading, '', ...paragraphs, cta ? `\n${cta.label}: ${cta.url}` : '', unsubscribeUrl ? `\nUnsubscribe: ${unsubscribeUrl}` : ''].join('\n');
  return { html, text };
}

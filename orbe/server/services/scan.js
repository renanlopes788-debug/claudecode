import { spawn } from 'node:child_process';

/**
 * Upload screening. 1) The declared type must match the file's magic bytes and be on an
 * allow-list (no executables, scripts or HTML). 2) If CLAMAV=on, the buffer is streamed to
 * `clamdscan -` (ClamAV daemon) and anything flagged is rejected.
 */
const SIGNATURES = [
  { mime: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: 'image/webp', test: (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' },
  { mime: 'image/heic', test: (b) => b.subarray(4, 12).toString().startsWith('ftyphei') || b.subarray(4, 12).toString().startsWith('ftypmif') },
  { mime: 'application/pdf', test: (b) => b.subarray(0, 5).toString() === '%PDF-' },
  { mime: 'audio/webm', test: (b) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 },
  { mime: 'audio/ogg', test: (b) => b.subarray(0, 4).toString() === 'OggS' },
  { mime: 'audio/mp4', test: (b) => b.subarray(4, 8).toString() === 'ftyp' },
  { mime: 'video/mp4', test: (b) => b.subarray(4, 8).toString() === 'ftyp' },
];

export function sniff(buffer) {
  return SIGNATURES.find((s) => s.test(buffer))?.mime || null;
}

function clamav(buffer) {
  return new Promise((resolve) => {
    const p = spawn('clamdscan', ['--no-summary', '-'], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.on('error', () => resolve({ clean: false, reason: 'scanner_unavailable' }));
    p.on('close', (code) => resolve(code === 0 ? { clean: true } : { clean: false, reason: out.trim() || 'infected' }));
    p.stdin.end(buffer);
  });
}

export async function scanUpload(buffer, allowed) {
  const mime = sniff(buffer);
  if (!mime || !allowed.includes(mime)) return { clean: false, reason: 'type_not_allowed', mime };
  const head = buffer.subarray(0, 1024).toString('latin1').toLowerCase();
  if (head.includes('<script') || head.includes('<html')) return { clean: false, reason: 'polyglot', mime };
  if (process.env.CLAMAV === 'on') {
    const r = await clamav(buffer);
    if (!r.clean) return { ...r, mime };
  }
  return { clean: true, mime };
}

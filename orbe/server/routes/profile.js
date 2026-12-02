import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { config } from '../config.js';
import { all, one, run, tx } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, bad, notFound, now, uid, validate, HttpError } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { TRADES, MATERIALS, PROCESSES, POSITIONS, STANDARDS, LEVELS, AVAILABILITY } from '../lib/domain.js';
import { completeness, loadFullProfile } from '../services/profile.js';
import { scanUpload } from '../services/scan.js';
import { storage } from '../services/storage.js';

const r = Router();
r.use(requireAuth('professional'));

const upload = (max) => multer({ storage: multer.memoryStorage(), limits: { fileSize: max, files: 1 } });

r.get('/', ah(async (req, res) => {
  const full = loadFullProfile(req.user.id);
  res.json({ ...full, completeness: completeness(full) });
}));

r.put('/', ah(async (req, res) => {
  const b = validate(req.body, {
    name: { type: 'string', max: 120, min: 2 },
    headline: { type: 'string', max: 140 },
    phone: { type: 'string', max: 40 },
    nationality: { type: 'string', max: 60 },
    country: { type: 'string', max: 60 },
    city: { type: 'string', max: 80 },
    trade: { type: 'string', enum: TRADES },
    years_experience: { type: 'number', int: true, min: 0, max: 60 },
    materials: { type: 'array', of: 'string', enum: MATERIALS },
    pipe_size_min: { type: 'number', min: 0, max: 120 },
    pipe_size_max: { type: 'number', min: 0, max: 120 },
    welding_processes: { type: 'array', of: 'string', enum: PROCESSES },
    welding_positions: { type: 'array', of: 'string', enum: POSITIONS },
    standards: { type: 'array', of: 'string', enum: STANDARDS },
    availability: { type: 'string', enum: AVAILABILITY },
    mobility_countries: { type: 'array', of: 'string', max: 40 },
    travel: { type: 'boolean' },
    relocation: { type: 'boolean' },
    salary_expectation: { type: 'number', int: true, min: 0, max: 1e6 },
    salary_currency: { type: 'string', enum: ['EUR', 'USD', 'GBP', 'BRL', 'CHF'] },
    salary_period: { type: 'string', enum: ['hour', 'day', 'month', 'year'] },
    summary: { type: 'string', max: 1500 },
  });
  if (b.name) run('UPDATE users SET name = ? WHERE id = ?', b.name, req.user.id);
  delete b.name;
  const cols = Object.keys(b);
  if (cols.length) {
    const vals = cols.map((k) => (Array.isArray(b[k]) ? JSON.stringify(b[k]) : typeof b[k] === 'boolean' ? Number(b[k]) : b[k]));
    run(`UPDATE profiles SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = ? WHERE user_id = ?`, ...vals, now(), req.user.id);
  }
  const full = loadFullProfile(req.user.id);
  res.json({ ...full, completeness: completeness(full) });
}));

/* Experience ------------------------------------------------------------ */
const expSchema = {
  company: { type: 'string', required: true, max: 120 },
  role: { type: 'string', required: true, max: 120 },
  location: { type: 'string', max: 120 },
  start_date: { type: 'date' },
  end_date: { type: 'date' },
  description: { type: 'string', max: 2000 },
  tags: { type: 'array', of: 'string', max: 20 },
};
r.post('/experiences', ah(async (req, res) => {
  const b = validate(req.body, expSchema);
  const id = uid();
  run('INSERT INTO experiences (id, user_id, company, role, location, start_date, end_date, description, tags) VALUES (?,?,?,?,?,?,?,?,?)',
    id, req.user.id, b.company, b.role, b.location ?? null, b.start_date ?? null, b.end_date ?? null, b.description ?? null, JSON.stringify(b.tags || []));
  res.status(201).json({ id });
}));
r.put('/experiences/:id', ah(async (req, res) => {
  const b = validate(req.body, expSchema);
  const x = run('UPDATE experiences SET company=?, role=?, location=?, start_date=?, end_date=?, description=?, tags=? WHERE id=? AND user_id=?',
    b.company, b.role, b.location ?? null, b.start_date ?? null, b.end_date ?? null, b.description ?? null, JSON.stringify(b.tags || []), req.params.id, req.user.id);
  if (!x.changes) throw notFound();
  res.json({ ok: true });
}));
r.delete('/experiences/:id', ah(async (req, res) => {
  run('DELETE FROM experiences WHERE id = ? AND user_id = ?', req.params.id, req.user.id);
  res.json({ ok: true });
}));

/* Certifications --------------------------------------------------------- */
const certSchema = {
  name: { type: 'string', required: true, max: 160 },
  issuer: { type: 'string', max: 120 },
  code: { type: 'string', max: 80 },
  issued_at: { type: 'date' },
  expires_at: { type: 'date' },
};
r.post('/certifications', ah(async (req, res) => {
  const b = validate(req.body, certSchema);
  const id = uid();
  run('INSERT INTO certifications (id, user_id, name, issuer, code, issued_at, expires_at) VALUES (?,?,?,?,?,?,?)',
    id, req.user.id, b.name, b.issuer ?? null, b.code ?? null, b.issued_at ?? null, b.expires_at ?? null);
  res.status(201).json({ id });
}));
r.delete('/certifications/:id', ah(async (req, res) => {
  run('DELETE FROM certifications WHERE id = ? AND user_id = ?', req.params.id, req.user.id);
  res.json({ ok: true });
}));

/* Languages (self-declared; ORBE-certified levels are written by the learning module) */
r.put('/languages', ah(async (req, res) => {
  const list = Array.isArray(req.body?.languages) ? req.body.languages.slice(0, 12) : [];
  tx(() => {
    run("DELETE FROM profile_languages WHERE user_id = ? AND source = 'self'", req.user.id);
    for (const l of list) {
      const v = validate(l, { language: { type: 'string', required: true, max: 8, pattern: /^[a-z]{2,3}$/ }, level: { type: 'string', required: true, enum: LEVELS } });
      const orbe = one("SELECT level FROM profile_languages WHERE user_id = ? AND language = ? AND source = 'orbe'", req.user.id, v.language);
      if (!orbe) run("INSERT INTO profile_languages (user_id, language, level, source) VALUES (?,?,?,'self')", req.user.id, v.language, v.level);
    }
  });
  res.json({ languages: all('SELECT language, level, source FROM profile_languages WHERE user_id = ?', req.user.id) });
}));

/* Portfolio -------------------------------------------------------------- */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

function watermarkSvg(width, text) {
  const size = Math.max(14, Math.round(width / 60));
  const safe = text.replace(/[<>&"]/g, '');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${size * 3}">
    <text x="${width - size}" y="${size * 2}" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="${size}"
      letter-spacing="${size * 0.15}" fill="#ffffff" fill-opacity="0.72">${safe}</text></svg>`);
}

r.post('/portfolio', upload(config.uploads.maxImageBytes).single('image'), ah(async (req, res) => {
  if (!req.file) throw bad('file_required');
  const meta = validate(req.body, {
    title: { type: 'string', required: true, max: 140 },
    description: { type: 'string', max: 1200 },
    material: { type: 'string', max: 120 },
    size: { type: 'string', max: 60 },
    location: { type: 'string', max: 120 },
    work_date: { type: 'date' },
    visibility: { type: 'string', enum: ['companies', 'private'] },
    watermark: { type: 'boolean' },
  });
  const scan = await scanUpload(req.file.buffer, IMAGE_TYPES);
  if (!scan.clean) throw new HttpError(422, 'upload_rejected', scan.reason);

  // Automatic compression; .rotate() applies EXIF orientation and sharp drops all metadata
  // (including GPS location) unless asked to keep it.
  let img = sharp(req.file.buffer, { failOn: 'error' }).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true });
  const { data, info } = await img.webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
  let final = data;
  if (meta.watermark) {
    const label = `ORBE · ${req.user.name}`.toUpperCase();
    final = await sharp(data).composite([{ input: watermarkSvg(info.width, label), gravity: 'southeast' }]).webp({ quality: 80 }).toBuffer();
  }
  const thumb = await sharp(final).resize({ width: 640 }).webp({ quality: 72 }).toBuffer();
  const id = uid();
  const key = `portfolio/${req.user.id}/${id}.webp`;
  const tkey = `portfolio/${req.user.id}/${id}-thumb.webp`;
  await storage.put(key, final);
  await storage.put(tkey, thumb);
  const sort = (one('SELECT MAX(sort) m FROM portfolio_items WHERE user_id = ?', req.user.id)?.m ?? -1) + 1;
  run(`INSERT INTO portfolio_items (id, user_id, title, description, material, size, location, work_date, visibility, image_key, thumb_key, width, height, sort)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    id, req.user.id, meta.title, meta.description ?? null, meta.material ?? null, meta.size ?? null, meta.location ?? null,
    meta.work_date ?? null, meta.visibility || 'companies', key, tkey, info.width, info.height, sort);
  audit(req, 'portfolio.upload', 'portfolio_item', id, { bytesIn: req.file.size, bytesOut: final.length });
  res.status(201).json(one('SELECT * FROM portfolio_items WHERE id = ?', id));
}));

r.patch('/portfolio/:id', ah(async (req, res) => {
  const b = validate(req.body, {
    title: { type: 'string', max: 140 }, description: { type: 'string', max: 1200 }, material: { type: 'string', max: 120 },
    size: { type: 'string', max: 60 }, location: { type: 'string', max: 120 }, work_date: { type: 'date' },
    visibility: { type: 'string', enum: ['companies', 'private'] }, sort: { type: 'number', int: true, min: 0 },
  });
  const cols = Object.keys(b);
  if (!cols.length) return res.json({ ok: true });
  const x = run(`UPDATE portfolio_items SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ? AND user_id = ?`, ...cols.map((c) => b[c]), req.params.id, req.user.id);
  if (!x.changes) throw notFound();
  res.json(one('SELECT * FROM portfolio_items WHERE id = ?', req.params.id));
}));

r.delete('/portfolio/:id', ah(async (req, res) => {
  const item = one('SELECT * FROM portfolio_items WHERE id = ? AND user_id = ?', req.params.id, req.user.id);
  if (!item) throw notFound();
  run('DELETE FROM portfolio_items WHERE id = ?', item.id);
  await storage.del(item.image_key);
  await storage.del(item.thumb_key);
  res.json({ ok: true });
}));

/* Documents (certificates, IDs…) — private to the owner and ORBE staff */
r.post('/documents', upload(config.uploads.maxDocBytes).single('file'), ah(async (req, res) => {
  if (!req.file) throw bad('file_required');
  const b = validate(req.body, { title: { type: 'string', required: true, max: 140 }, doc_type: { type: 'string', max: 60 } });
  const scan = await scanUpload(req.file.buffer, ['application/pdf', 'image/jpeg', 'image/png']);
  if (!scan.clean) throw new HttpError(422, 'upload_rejected', scan.reason);
  const fileId = uid();
  const key = `documents/${req.user.id}/${fileId}`;
  await storage.put(key, req.file.buffer);
  tx(() => {
    run('INSERT INTO files (id, owner_id, kind, storage_key, original_name, mime, size) VALUES (?,?,?,?,?,?,?)',
      fileId, req.user.id, 'document', key, req.file.originalname.slice(0, 160), scan.mime, req.file.size);
    run('INSERT INTO documents (id, user_id, file_id, title, doc_type) VALUES (?,?,?,?,?)', uid(), req.user.id, fileId, b.title, b.doc_type ?? null);
  });
  audit(req, 'document.upload', 'file', fileId);
  res.status(201).json({ ok: true });
}));

r.delete('/documents/:id', ah(async (req, res) => {
  const d = one('SELECT d.*, f.storage_key FROM documents d JOIN files f ON f.id = d.file_id WHERE d.id = ? AND d.user_id = ?', req.params.id, req.user.id);
  if (!d) throw notFound();
  run('DELETE FROM files WHERE id = ?', d.file_id);
  await storage.del(d.storage_key);
  res.json({ ok: true });
}));

export default r;

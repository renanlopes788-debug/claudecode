import { Router } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { all, one, run, tx } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, bad, forbidden, notFound, now, parseJson, uid, validate, HttpError } from '../lib/util.js';
import { audit } from '../lib/audit.js';
import { scanUpload } from '../services/scan.js';
import { storage } from '../services/storage.js';

/** Files & materials library: search, filters, bookmarks, access levels, versions, stats. */
const r = Router();
r.use(requireAuth());
const CATS = ['handbook', 'table', 'checklist', 'glossary', 'template', 'video', 'course'];

const shape = (m, userId) => ({
  ...m, title: parseJson(m.title, {}), description: parseJson(m.description, {}),
  bookmarked: !!one('SELECT 1 FROM bookmarks WHERE user_id = ? AND material_id = ?', userId, m.id),
});

export function canAccess(user, m) {
  if (user.role === 'hr' || user.role === 'admin') return true;
  if (m.access === 'free') return true;
  if (m.access === 'premium') return one("SELECT 1 FROM subscriptions WHERE user_id = ? AND plan = 'premium'", user.id) != null;
  if (m.access === 'course') {
    return one('SELECT 1 FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.user_id = ? AND (? IS NULL OR l.language = ?) LIMIT 1', user.id, m.course_language, m.course_language) != null;
  }
  return false;
}

r.get('/', ah(async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const cat = CATS.includes(req.query.category) ? req.query.category : null;
  let rows = all(`SELECT * FROM materials ${cat ? 'WHERE category = ?' : ''} ORDER BY updated_at DESC, created_at DESC`, ...(cat ? [cat] : []));
  if (q) rows = rows.filter((m) => `${m.title} ${m.description} ${m.slug}`.toLowerCase().includes(q));
  if (req.query.level) rows = rows.filter((m) => m.level === req.query.level || m.level === 'all');
  let out = rows.map((m) => ({ ...shape(m, req.user.id), locked: !canAccess(req.user, m) }));
  if (req.query.bookmarked === '1') out = out.filter((m) => m.bookmarked);
  res.json({ materials: out, categories: CATS });
}));

r.get('/:id', ah(async (req, res) => {
  const m = one('SELECT * FROM materials WHERE id = ? OR slug = ?', req.params.id, req.params.id);
  if (!m) throw notFound();
  res.json({
    ...shape(m, req.user.id), locked: !canAccess(req.user, m),
    versions: all('SELECT v.version, v.notes, v.created_at, f.size, f.mime FROM material_versions v JOIN files f ON f.id = v.file_id WHERE material_id = ? ORDER BY version DESC', m.id),
  });
}));

r.post('/:id/bookmark', ah(async (req, res) => {
  const exists = one('SELECT 1 FROM bookmarks WHERE user_id = ? AND material_id = ?', req.user.id, req.params.id);
  if (exists) run('DELETE FROM bookmarks WHERE user_id = ? AND material_id = ?', req.user.id, req.params.id);
  else run('INSERT INTO bookmarks (user_id, material_id) VALUES (?,?)', req.user.id, req.params.id);
  res.json({ bookmarked: !exists });
}));

r.get('/:id/download', ah(async (req, res) => {
  const m = one('SELECT * FROM materials WHERE id = ?', req.params.id);
  if (!m) throw notFound();
  if (!canAccess(req.user, m)) throw forbidden('access_level');
  const v = one('SELECT f.* FROM material_versions v JOIN files f ON f.id = v.file_id WHERE v.material_id = ? AND v.version = ?', m.id, Number(req.query.version) || m.current_version);
  if (!v) throw notFound();
  run('UPDATE materials SET downloads = downloads + 1 WHERE id = ?', m.id);
  run("INSERT INTO audit_log (actor_id, action, entity, entity_id) VALUES (?, 'library.download', 'material', ?)", req.user.id, m.id);
  res.type(v.mime).set('Content-Disposition', `${req.query.inline ? 'inline' : 'attachment'}; filename="${m.slug}-v${m.current_version}.pdf"`);
  storage.stream(v.storage_key).pipe(res);
}));

/* Admin: upload new material / new version (version control) */
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 80 * 1024 * 1024, files: 1 } });
const isAdmin = requireAuth('admin', 'hr');

export async function storeMaterialFile(buffer, originalName, ownerId) {
  const scan = await scanUpload(buffer, ['application/pdf', 'video/mp4']);
  if (!scan.clean) throw new HttpError(422, 'upload_rejected', scan.reason);
  const fileId = uid();
  const key = `materials/${fileId}`;
  await storage.put(key, buffer);
  run('INSERT INTO files (id, owner_id, kind, storage_key, original_name, mime, size) VALUES (?,?,?,?,?,?,?)', fileId, ownerId, 'material', key, originalName, scan.mime, buffer.length);
  return fileId;
}

r.post('/', isAdmin, upload.single('file'), ah(async (req, res) => {
  if (!req.file) throw bad('file_required');
  const b = validate(req.body, {
    slug: { type: 'string', required: true, max: 80, pattern: /^[a-z0-9-]+$/ },
    title_pt: { type: 'string', required: true, max: 200 }, title_en: { type: 'string', max: 200 }, title_fr: { type: 'string', max: 200 },
    description_pt: { type: 'string', max: 1000 }, description_en: { type: 'string', max: 1000 }, description_fr: { type: 'string', max: 1000 },
    category: { type: 'string', required: true, enum: CATS }, level: { type: 'string', enum: ['all', 'A1', 'A2', 'B1', 'B2', 'basic', 'advanced'] },
    access: { type: 'string', enum: ['free', 'premium', 'course'] }, course_language: { type: 'string', max: 4 },
  });
  if (one('SELECT 1 FROM materials WHERE slug = ?', b.slug)) throw new HttpError(409, 'slug_taken');
  const fileId = await storeMaterialFile(req.file.buffer, req.file.originalname, req.user.id);
  const id = uid();
  tx(() => {
    run('INSERT INTO materials (id, slug, title, description, category, level, access, course_language, updated_at) VALUES (?,?,?,?,?,?,?,?,?)',
      id, b.slug, JSON.stringify({ pt: b.title_pt, en: b.title_en || b.title_pt, fr: b.title_fr || b.title_en || b.title_pt }),
      JSON.stringify({ pt: b.description_pt || '', en: b.description_en || '', fr: b.description_fr || '' }), b.category, b.level || 'all', b.access || 'free', b.course_language || null, now());
    run('INSERT INTO material_versions (material_id, version, file_id, notes, uploaded_by) VALUES (?,?,?,?,?)', id, 1, fileId, 'Initial version', req.user.id);
  });
  audit(req, 'library.create', 'material', id);
  res.status(201).json({ id });
}));

r.post('/:id/versions', isAdmin, upload.single('file'), ah(async (req, res) => {
  if (!req.file) throw bad('file_required');
  const m = one('SELECT * FROM materials WHERE id = ?', req.params.id);
  if (!m) throw notFound();
  const fileId = await storeMaterialFile(req.file.buffer, req.file.originalname, req.user.id);
  const version = m.current_version + 1;
  tx(() => {
    run('INSERT INTO material_versions (material_id, version, file_id, notes, uploaded_by) VALUES (?,?,?,?,?)', m.id, version, fileId, String(req.body.notes || '').slice(0, 500), req.user.id);
    run('UPDATE materials SET current_version = ?, updated_at = ? WHERE id = ?', version, now(), m.id);
  });
  audit(req, 'library.new_version', 'material', m.id, { version });
  res.status(201).json({ version });
}));

r.patch('/:id', isAdmin, ah(async (req, res) => {
  const b = validate(req.body, { access: { type: 'string', enum: ['free', 'premium', 'course'] }, level: { type: 'string', max: 20 }, category: { type: 'string', enum: CATS } });
  const cols = Object.keys(b);
  if (cols.length) run(`UPDATE materials SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = ? WHERE id = ?`, ...cols.map((c) => b[c]), now(), req.params.id);
  res.json({ ok: true });
}));

export default r;

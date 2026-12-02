import { Router } from 'express';
import { one } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, notFound, forbidden } from '../lib/util.js';
import { storage } from '../services/storage.js';

/**
 * Authorised file access. Nothing in storage is public.
 *   portfolio images — owner, ORBE staff, or a company the photo is visible to
 *   documents/recordings — owner and ORBE staff only
 */
const r = Router();
r.use(requireAuth());
const staff = (u) => u.role === 'hr' || u.role === 'admin';

r.get('/portfolio/:id/:size(thumb|full)', ah(async (req, res) => {
  const p = one('SELECT * FROM portfolio_items WHERE id = ?', req.params.id);
  if (!p) throw notFound();
  const owner = p.user_id === req.user.id;
  let allowed = owner || staff(req.user);
  if (!allowed && req.user.role === 'company' && p.visibility === 'companies') {
    // companies see photos of professionals who were sent to them or who are discoverable
    allowed = !!one(`SELECT 1 FROM sends s JOIN companies c ON c.id = s.company_id WHERE s.user_id = ? AND c.owner_user_id = ?
                     UNION SELECT 1 FROM sending_prefs WHERE user_id = ? AND enabled = 1`, p.user_id, req.user.id, p.user_id);
  }
  if (!allowed) throw forbidden();
  res.type('image/webp').set('Cache-Control', 'private, max-age=3600');
  storage.stream(req.params.size === 'full' ? p.image_key : p.thumb_key).pipe(res);
}));

r.get('/documents/:id', ah(async (req, res) => {
  const d = one('SELECT d.user_id, f.* FROM documents d JOIN files f ON f.id = d.file_id WHERE d.id = ?', req.params.id);
  if (!d) throw notFound();
  if (d.user_id !== req.user.id && !staff(req.user)) throw forbidden();
  res.type(d.mime).set('Content-Disposition', `attachment; filename="${encodeURIComponent(d.original_name || 'document')}"`);
  storage.stream(d.storage_key).pipe(res);
}));

r.get('/recordings/:id', ah(async (req, res) => {
  const rec = one('SELECT r.user_id, f.* FROM recordings r JOIN files f ON f.id = r.file_id WHERE r.id = ?', req.params.id);
  if (!rec) throw notFound();
  if (rec.user_id !== req.user.id && !staff(req.user)) throw forbidden();
  res.type(rec.mime);
  storage.stream(rec.storage_key).pipe(res);
}));

export default r;

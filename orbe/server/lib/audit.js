import { run } from '../db.js';

/** Append-only audit log for security- and privacy-relevant actions. */
export function audit(req, action, entity, entityId, meta = {}) {
  run(
    'INSERT INTO audit_log (actor_id, action, entity, entity_id, meta, ip) VALUES (?,?,?,?,?,?)',
    req?.user?.id || null,
    action,
    entity || null,
    entityId || null,
    JSON.stringify(meta),
    req?.ip || null
  );
}

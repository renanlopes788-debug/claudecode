import { run } from '../db.js';
import { uid } from '../lib/util.js';

/** In-app notification (shown in the dashboard bell). */
export function notify(userId, type, payload = {}) {
  run('INSERT INTO notifications (id, user_id, type, payload) VALUES (?,?,?,?)', uid(), userId, type, JSON.stringify(payload));
}

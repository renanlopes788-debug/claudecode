import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

/**
 * Object storage abstraction. Local disk in development; swap for S3/R2/GCS in production
 * by implementing the same four functions (keys stay identical). Files are never served
 * statically: every download goes through an authorised route.
 */
const base = () => path.join(config.dataDir, 'storage');
const safe = (key) => {
  const p = path.normalize(path.join(base(), key));
  if (!p.startsWith(base())) throw new Error('invalid storage key');
  return p;
};

export const storage = {
  async put(key, buffer) {
    const p = safe(key);
    await fs.promises.mkdir(path.dirname(p), { recursive: true });
    await fs.promises.writeFile(p, buffer);
    return key;
  },
  async get(key) {
    return fs.promises.readFile(safe(key));
  },
  stream(key) {
    return fs.createReadStream(safe(key));
  },
  exists(key) {
    return fs.existsSync(safe(key));
  },
  async del(key) {
    if (!key) return;
    await fs.promises.rm(safe(key), { force: true });
  },
};

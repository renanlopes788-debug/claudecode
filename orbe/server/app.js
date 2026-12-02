import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { csrf, loadSession } from './lib/session.js';
import { HttpError } from './lib/util.js';
import auth from './routes/auth.js';
import profile from './routes/profile.js';
import cv from './routes/cv.js';
import sending from './routes/sending.js';
import publicRoutes from './routes/public.js';
import files from './routes/files.js';
import company from './routes/company.js';
import hr from './routes/hr.js';
import me from './routes/me.js';
import learn from './routes/learn.js';
import library from './routes/library.js';
import admin from './routes/admin.js';
// side-effect: register background job handlers
import './services/mailer.js';
import './services/cvgen.js';
import './services/sending.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: { 'img-src': ["'self'", 'data:', 'blob:'], 'media-src': ["'self'", 'blob:'], 'style-src': ["'self'", "'unsafe-inline'"], 'frame-src': ["'self'"] },
    },
    crossOriginEmbedderPolicy: false,
    strictTransportSecurity: config.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  }));
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: config.isTest ? 100000 : 1500, standardHeaders: 'draft-7', legacyHeaders: false }));
  app.use('/api', loadSession, csrf);

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', auth);
  app.use('/api/me', me);
  app.use('/api/profile', profile);
  app.use('/api/cv', cv);
  app.use('/api/sending', sending);
  app.use('/api/public', publicRoutes);
  app.use('/api/files', files);
  app.use('/api/company', company);
  app.use('/api/hr', hr);
  app.use('/api/learn', learn);
  app.use('/api/library', library);
  app.use('/api/admin', admin);
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'not_found')));

  // Production: serve the built front end with SPA fallback.
  const dist = path.join(config.root, 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { index: false, maxAge: '1y', setHeaders: (res, p) => p.endsWith('.html') && res.setHeader('Cache-Control', 'no-cache') }));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  // Errors: never leak stack traces.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    if (err?.code === 'LIMIT_FILE_SIZE') err = new HttpError(413, 'file_too_large');
    if (err?.type === 'entity.too.large') err = new HttpError(413, 'payload_too_large');
    const status = err.status || 500;
    if (status >= 500 && !config.isTest) console.error(err);
    res.status(status).json({ error: err.code || 'server_error', ...(err.details ? { details: err.details } : {}) });
  });
  return app;
}

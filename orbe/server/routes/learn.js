import { Router } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { all, one, run } from '../db.js';
import { requireAuth } from '../lib/session.js';
import { ah, bad, notFound, now, parseJson, uid, validate, HttpError } from '../lib/util.js';
import { buildExercises, completeLesson, getPack, grade, learningStats, publicExercises, reviewCard, LEVELS } from '../services/learning.js';
import { scanUpload } from '../services/scan.js';
import { storage } from '../services/storage.js';

const r = Router();
r.use(requireAuth());

r.get('/languages', ah(async (req, res) => {
  const langs = all('SELECT * FROM learn_languages WHERE enabled = 1').map((l) => {
    const p = getPack(l.code);
    return { code: l.code, name: l.name, native: p?.native, speech: p?.speech };
  });
  res.json({ languages: langs, stats: learningStats(req.user.id) });
}));

r.get('/:lang/path', ah(async (req, res) => {
  const pack = getPack(req.params.lang);
  if (!pack) throw notFound();
  const progress = new Map(all('SELECT lesson_id, score FROM lesson_progress WHERE user_id = ?', req.user.id).map((p) => [p.lesson_id, p.score]));
  const certs = new Set(all('SELECT level FROM certificates WHERE user_id = ? AND language = ?', req.user.id, pack.code).map((c) => c.level));
  res.json({
    code: pack.code, name: pack.name, native: pack.native, speech: pack.speech,
    levels: pack.levels.map((lv) => ({
      level: lv.level,
      certified: certs.has(lv.level),
      units: lv.units.map((u) => ({
        id: u.id, title: u.title,
        lessons: u.lessons.map((l) => {
          const id = `${pack.code}.${lv.level}.${l.slug}`;
          return { id, title: l.title, topic: l.topic, vocabCount: l.vocab.length, score: progress.get(id) ?? null };
        }),
      })),
    })),
  });
}));

r.get('/lesson/:id', ah(async (req, res) => {
  const built = buildExercises(req.params.id);
  if (!built) throw notFound();
  const { row, lesson, exercises } = built;
  const pack = getPack(row.language);
  res.json({
    id: row.id, language: row.language, level: row.level, speech: pack?.speech,
    title: lesson.title, intro: lesson.intro, phrases: lesson.phrases, speaking: lesson.speaking,
    vocab: lesson.vocab.map((id) => one('SELECT * FROM glossary_terms WHERE id = ?', id)).filter(Boolean),
    exercises: publicExercises(exercises),
    progress: one('SELECT score, completed_at FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', req.user.id, row.id) || null,
  });
}));

r.post('/lesson/:id/submit', ah(async (req, res) => {
  const built = buildExercises(req.params.id);
  if (!built) throw notFound();
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const g = grade(built.exercises, answers);
  const { passed, certificate } = completeLesson(req.user.id, req.params.id, g.score);
  res.json({ ...g, passed, certificate, stats: learningStats(req.user.id) });
}));

r.get('/glossary', ah(async (req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const cat = req.query.category;
  const rows = all(`SELECT * FROM glossary_terms WHERE (en LIKE ? OR pt LIKE ? OR fr LIKE ?) ${cat ? 'AND category = ?' : ''} ORDER BY category, en`, q, q, q, ...(cat ? [cat] : []));
  res.json({ terms: rows, categories: all('SELECT DISTINCT category FROM glossary_terms ORDER BY category').map((c) => c.category) });
}));

r.get('/flashcards', ah(async (req, res) => {
  const lang = req.query.lang || 'en';
  const cards = all(`SELECT f.*, g.en, g.pt, g.fr, g.category FROM flashcards f JOIN glossary_terms g ON g.id = f.term_id
    WHERE f.user_id = ? AND f.language = ? AND f.due_at <= ? ORDER BY f.due_at LIMIT 30`, req.user.id, lang, now());
  const total = one('SELECT COUNT(*) n FROM flashcards WHERE user_id = ? AND language = ?', req.user.id, lang).n;
  res.json({ cards, total });
}));

r.post('/flashcards/review', ah(async (req, res) => {
  const b = validate(req.body, { termId: { type: 'string', required: true }, language: { type: 'string', required: true }, grade: { type: 'number', required: true, int: true, min: 0, max: 5 } });
  const card = one('SELECT * FROM flashcards WHERE user_id = ? AND term_id = ? AND language = ?', req.user.id, b.termId, b.language);
  if (!card) throw notFound();
  const next = reviewCard(card, b.grade);
  run('UPDATE flashcards SET ease = ?, interval_days = ?, reps = ?, due_at = ? WHERE user_id = ? AND term_id = ? AND language = ?', next.ease, next.interval_days, next.reps, next.due_at, req.user.id, b.termId, b.language);
  run('INSERT INTO activity (user_id, day, xp) VALUES (?, date(\'now\'), 1) ON CONFLICT(user_id, day) DO UPDATE SET xp = xp + 1', req.user.id);
  res.json(next);
}));

/* Speaking practice: the recording is stored privately for the learner (and ORBE tutors). */
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.uploads.maxAudioBytes, files: 1 } });
r.post('/recordings', upload.single('audio'), ah(async (req, res) => {
  if (!req.file) throw bad('file_required');
  const scan = await scanUpload(req.file.buffer, ['audio/webm', 'audio/ogg', 'audio/mp4']);
  if (!scan.clean) throw new HttpError(422, 'upload_rejected', scan.reason);
  const fileId = uid();
  const key = `recordings/${req.user.id}/${fileId}`;
  await storage.put(key, req.file.buffer);
  run('INSERT INTO files (id, owner_id, kind, storage_key, mime, size) VALUES (?,?,?,?,?,?)', fileId, req.user.id, 'recording', key, scan.mime, req.file.size);
  const id = uid();
  run('INSERT INTO recordings (id, user_id, lesson_id, file_id) VALUES (?,?,?,?)', id, req.user.id, String(req.body.lessonId || '').slice(0, 80) || null, fileId);
  run('INSERT INTO activity (user_id, day, xp) VALUES (?, date(\'now\'), 3) ON CONFLICT(user_id, day) DO UPDATE SET xp = xp + 3', req.user.id);
  res.status(201).json({ id });
}));

r.get('/recordings', ah(async (req, res) => {
  res.json({ recordings: all('SELECT id, lesson_id, created_at FROM recordings WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', req.user.id) });
}));

r.get('/certificates/:code', ah(async (req, res) => {
  const c = one('SELECT c.*, u.name FROM certificates c JOIN users u ON u.id = c.user_id WHERE c.code = ? AND (c.user_id = ? OR ? IN (\'hr\',\'admin\'))', req.params.code, req.user.id, req.user.role);
  if (!c) throw notFound();
  res.json(c);
}));

export default r;

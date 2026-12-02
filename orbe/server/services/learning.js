import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from '../config.js';
import { all, one, run, tx } from '../db.js';
import { addDays, now, parseJson, today, uid } from '../lib/util.js';
import { levelRank } from '../lib/domain.js';
import { notify } from './notify.js';

/**
 * Learning content lives in language packs: server/content/<code>/course.json plus the shared
 * glossary. Adding a language = adding a folder; it is picked up on start (no code changes).
 */
const CONTENT = () => path.join(config.root, 'server', 'content');
export const LEVELS = ['A1', 'A2', 'B1', 'B2'];
let packs = {};

export function loadContent() {
  const glossary = JSON.parse(fs.readFileSync(path.join(CONTENT(), 'glossary.json'), 'utf8'));
  packs = {};
  tx(() => {
    for (const g of glossary) {
      run(`INSERT INTO glossary_terms (id, category, en, pt, fr) VALUES (?,?,?,?,?)
           ON CONFLICT(id) DO UPDATE SET category = excluded.category, en = excluded.en, pt = excluded.pt, fr = excluded.fr`, g.id, g.category, g.en, g.pt, g.fr);
    }
    for (const dir of fs.readdirSync(CONTENT(), { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const file = path.join(CONTENT(), dir.name, 'course.json');
      if (!fs.existsSync(file)) continue;
      const pack = JSON.parse(fs.readFileSync(file, 'utf8'));
      packs[pack.code] = pack;
      run('INSERT INTO learn_languages (code, name) VALUES (?, ?) ON CONFLICT(code) DO UPDATE SET name = excluded.name', pack.code, pack.name);
      let pos = 0;
      for (const lv of pack.levels) for (const unit of lv.units) for (const l of unit.lessons) {
        const id = `${pack.code}.${lv.level}.${l.slug}`;
        run(`INSERT INTO lessons (id, language, level, unit, position, title, topic, content) VALUES (?,?,?,?,?,?,?,?)
             ON CONFLICT(id) DO UPDATE SET level = excluded.level, unit = excluded.unit, position = excluded.position, title = excluded.title, topic = excluded.topic, content = excluded.content`,
          id, pack.code, lv.level, unit.id, pos++, JSON.stringify(l.title), l.topic, JSON.stringify(l));
      }
    }
  });
  return Object.keys(packs);
}
export const getPack = (code) => packs[code];

/* Deterministic exercise generation (same lesson → same exercises → server-side grading) */
function rng(seed) {
  let h = crypto.createHash('sha256').update(seed).digest().readUInt32LE(0);
  return () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
    return h / 2 ** 32;
  };
}
const shuffle = (arr, rand) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const normalize = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[’']/g, "'").replace(/[.,!?;:«»"]/g, '').replace(/\s+/g, ' ').trim();

export function buildExercises(lessonId) {
  const row = one('SELECT * FROM lessons WHERE id = ?', lessonId);
  if (!row) return null;
  const lesson = parseJson(row.content, {});
  const lang = row.language;
  const rand = rng(lessonId);
  const terms = lesson.vocab.map((id) => one('SELECT * FROM glossary_terms WHERE id = ?', id)).filter(Boolean);
  const ex = [];
  // 1. Vocabulary recognition (PT → target)
  for (const t of shuffle(terms, rand).slice(0, 4)) {
    const distract = shuffle(terms.filter((x) => x.id !== t.id), rand).slice(0, 2).map((x) => x[lang]);
    const options = shuffle([t[lang], ...distract], rand);
    ex.push({ type: 'vocab', prompt: { pt: t.pt, en: t.en }, termId: t.id, options, answer: options.indexOf(t[lang]) });
  }
  // 2. Listening: hear a phrase, choose its meaning
  for (const ph of shuffle(lesson.phrases, rand).slice(0, 2)) {
    const others = shuffle(lesson.phrases.filter((x) => x !== ph), rand).slice(0, 2);
    const options = shuffle([ph, ...others], rand).map((x) => ({ pt: x.pt, en: x.en }));
    ex.push({ type: 'listen', say: ph.t, options, answer: options.findIndex((o) => o.pt === ph.pt) });
  }
  // 3. Matching pairs
  const pairs = shuffle(terms, rand).slice(0, 4);
  const right = shuffle(pairs, rand);
  ex.push({ type: 'match', left: pairs.map((p) => p[lang]), right: right.map((p) => ({ pt: p.pt, en: p.en })), answer: pairs.map((p) => right.indexOf(p)) });
  // 4. Authored exercises (fill, order, choice)
  for (const e of lesson.exercises) {
    if (e.type === 'fill') ex.push({ type: 'fill', text: e.text, options: shuffle(e.options, rand), answer: e.answer });
    else if (e.type === 'order') ex.push({ type: 'order', words: shuffle(e.answer.split(' '), rand), answer: e.answer });
    else if (e.type === 'choice') ex.push({ type: 'choice', q: e.q, options: e.options, answer: e.answer, shuffled: false });
  }
  return { row, lesson, exercises: ex };
}

export const publicExercises = (exs) => exs.map(({ answer, termId, ...e }, i) => ({ i, ...e }));

export function grade(exercises, answers = []) {
  const results = exercises.map((e, i) => {
    const a = answers[i];
    let ok = false;
    if (e.type === 'vocab' || e.type === 'listen' || e.type === 'choice') ok = Number(a) === e.answer;
    else if (e.type === 'fill') ok = normalize(a) === normalize(e.answer);
    else if (e.type === 'order') ok = normalize(Array.isArray(a) ? a.join(' ') : a) === normalize(e.answer);
    else if (e.type === 'match') ok = Array.isArray(a) && a.length === e.answer.length && a.every((x, j) => Number(x) === e.answer[j]);
    return { ok, expected: e.type === 'order' || e.type === 'fill' ? e.answer : e.answer };
  });
  const score = Math.round((results.filter((r) => r.ok).length / Math.max(1, results.length)) * 100);
  return { score, results };
}

/* Progress, XP, streaks, flashcards, certificates ---------------------- */
export function addXp(userId, xp) {
  run('INSERT INTO activity (user_id, day, xp) VALUES (?,?,?) ON CONFLICT(user_id, day) DO UPDATE SET xp = xp + excluded.xp', userId, today(), xp);
}

export function streak(userId) {
  const days = new Set(all('SELECT day FROM activity WHERE user_id = ? ORDER BY day DESC LIMIT 400', userId).map((d) => d.day));
  let n = 0;
  let d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d = new Date(Date.now() - 864e5); // today not done yet: count from yesterday
  while (days.has(d.toISOString().slice(0, 10))) {
    n++;
    d = new Date(d.getTime() - 864e5);
  }
  return n;
}

export function completeLesson(userId, lessonId, score) {
  const { row, lesson } = buildExercises(lessonId);
  const prev = one('SELECT score FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', userId, lessonId);
  const passed = score >= 70;
  if (passed && (!prev || score > prev.score)) {
    run('INSERT INTO lesson_progress (user_id, lesson_id, score, completed_at) VALUES (?,?,?,?) ON CONFLICT(user_id, lesson_id) DO UPDATE SET score = excluded.score, completed_at = excluded.completed_at', userId, lessonId, score, now());
  }
  addXp(userId, 5 + Math.round(score / 10));
  let certificate = null;
  if (passed) {
    for (const id of lesson.vocab) run('INSERT OR IGNORE INTO flashcards (user_id, term_id, language, due_at) VALUES (?,?,?,?)', userId, id, row.language, now());
    certificate = maybeCertify(userId, row.language, row.level);
  }
  return { passed, certificate };
}

/** All lessons of a level passed → certificate + ORBE-verified language level on the profile/CV. */
export function maybeCertify(userId, language, level) {
  const total = one('SELECT COUNT(*) n FROM lessons WHERE language = ? AND level = ?', language, level).n;
  const done = one('SELECT COUNT(*) n FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.user_id = ? AND l.language = ? AND l.level = ?', userId, language, level).n;
  if (!total || done < total) return null;
  if (one('SELECT 1 FROM certificates WHERE user_id = ? AND language = ? AND level = ?', userId, language, level)) return null;
  const code = `ORBE-${language.toUpperCase()}-${level}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  run('INSERT INTO certificates (id, user_id, language, level, code) VALUES (?,?,?,?,?)', uid(), userId, language, level, code);
  const current = one('SELECT level FROM profile_languages WHERE user_id = ? AND language = ?', userId, language);
  if (!current || levelRank(current.level) <= levelRank(level)) {
    run("INSERT INTO profile_languages (user_id, language, level, source) VALUES (?,?,?,'orbe') ON CONFLICT(user_id, language) DO UPDATE SET level = excluded.level, source = 'orbe'", userId, language, level);
  }
  notify(userId, 'certificate', { language, level, code });
  return { language, level, code };
}

/** SM-2 spaced repetition. grade: 0–5 (again=1, hard=3, good=4, easy=5). */
export function reviewCard(card, grade) {
  let { ease, interval_days: interval, reps } = card;
  if (grade < 3) {
    reps = 0;
    interval = 0; // see again today
  } else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease);
    ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  }
  const due = grade < 3 ? new Date(Date.now() + 10 * 60 * 1000).toISOString() : addDays(now(), interval);
  return { ease: Math.round(ease * 100) / 100, interval_days: interval, reps, due_at: due };
}

export function learningStats(userId) {
  const byLang = all(`SELECT l.language, COUNT(*) total, SUM(CASE WHEN p.user_id IS NOT NULL THEN 1 ELSE 0 END) done
    FROM lessons l LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = ? GROUP BY l.language`, userId);
  return {
    streak: streak(userId),
    xpWeek: one('SELECT COALESCE(SUM(xp),0) n FROM activity WHERE user_id = ? AND day > ?', userId, addDays(now(), -7).slice(0, 10)).n,
    languages: byLang,
    due: one('SELECT COUNT(*) n FROM flashcards WHERE user_id = ? AND due_at <= ?', userId, now()).n,
    certificates: all('SELECT language, level, code, issued_at FROM certificates WHERE user_id = ? ORDER BY issued_at DESC', userId),
  };
}

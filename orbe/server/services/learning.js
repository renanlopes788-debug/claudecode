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

export { publicExercises, grade, reviewCard } from './learning-core.js';
import { buildExercisesFrom } from './learning-core.js';

export function buildExercises(lessonId) {
  const row = one('SELECT * FROM lessons WHERE id = ?', lessonId);
  if (!row) return null;
  return buildExercisesFrom(row, parseJson(row.content, {}), (id) => one('SELECT * FROM glossary_terms WHERE id = ?', id));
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

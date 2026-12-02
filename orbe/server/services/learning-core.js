/** Exercise generation, grading and spaced repetition — no Node-only imports (shared with the in-browser demo). */

/* Deterministic exercise generation (same lesson → same exercises → server-side grading) */
function rng(seed) {
  // FNV-1a hash of the seed → xorshift32 (same sequence in Node and in the browser)
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h = h || 1;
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

/** row = { id, language, level, content|lesson }, getTerm(id) → glossary term */
export function buildExercisesFrom(row, lesson, getTerm) {
  const lessonId = row.id;
  const lang = row.language;
  const rand = rng(lessonId);
  const terms = lesson.vocab.map(getTerm).filter(Boolean);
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
  const due = grade < 3 ? new Date(Date.now() + 10 * 60 * 1000).toISOString() : new Date(Date.now() + interval * 864e5).toISOString();
  return { ease: Math.round(ease * 100) / 100, interval_days: interval, reps, due_at: due };
}


import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { linkProps, navigate } from '../../lib/router.js';
import { Button, Card, Empty, ErrorBox, Input, Loading, PageHead, Pill, Ring, Stat, Tabs, useT, useToast } from '../ui.jsx';

/* Text-to-speech pronunciation (Web Speech API) */
export function speak(text, lang) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.92;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith(lang.slice(0, 2)));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}
const Speaker = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path d="M4 10v4h4l5 4V6L8 10H4Zm12-1a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export function SayButton({ text, lang, label }) {
  const t = useT();
  return (
    <button type="button" className="icon-btn" onClick={() => speak(text, lang)} aria-label={`${label || t('learn.listen')}: ${text}`} title={t('learn.tapToHear')}>
      <Speaker />
    </button>
  );
}

const CAT_ICON = {
  safety: 'M12 3 4 6v6c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V6l-8-3Z', tools: 'M14 6l4 4-9 9H5v-4l9-9Zm2-2 4 4', pipe: 'M3 9h18v6H3zM7 9v6M17 9v6', fittings: 'M4 14V8a4 4 0 0 1 4-4h6M4 14h6v6M14 4v6h6',
  flanges: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', valves: 'M3 9v6l9-3-9-3Zm18 0v6l-9-3 9-3ZM12 12V5m-3 0h6', drawings: 'M4 18 12 4l8 14H4Zm4-4h8',
  welding: 'M4 20 14 10m2-6 4 4-6 6-4-4 6-6ZM4 16l2 2', metalwork: 'M5 5h14M5 19h14M12 5v14M8 5v3M16 5v3M8 16v3M16 16v3', inspection: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm5 11 5 5', work: 'M4 8h16v11H4zM9 8V5h6v3',
};
export const CatIcon = ({ cat, size = 40 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ color: 'var(--earth)' }}>
    <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeOpacity=".25" />
    <path d={CAT_ICON[cat] || CAT_ICON.work} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" transform="translate(4.8 4.8) scale(.6)" />
  </svg>
);

export default function Learn({ lang: initial }) {
  const t = useT();
  const langs = useApi('/learn/languages');
  const [lang, setLang] = useState(initial || 'en');
  const path = useApi(`/learn/${lang}/path`);
  if (langs.error) return <ErrorBox error={langs.error} onRetry={langs.reload} />;
  if (!langs.data) return <Loading />;
  const s = langs.data.stats;
  return (
    <>
      <PageHead kicker={t('nav.learn')} title={t('learn.title')} lead={t('learn.lead')}
        actions={<>
          <a className="ab ab--line" {...linkProps(`/app/flashcards?lingua=${lang}`)}><span>{t('learn.flashcards')} · {s.due}</span></a>
          <a className="ab ab--line" {...linkProps('/app/glossario')}><span>{t('learn.glossary')}</span></a>
        </>}
      />
      <div className="cols" style={{ marginBottom: '2rem' }}>
        <Card className="span-12" tone="ink">
          <div className="row" style={{ gap: 'clamp(1.5rem, 5vw, 5rem)' }}>
            <Stat n={s.streak} label={t('learn.streak')} />
            <Stat n={s.xpWeek} label={t('dash.xp')} />
            <Stat n={s.due} label={t('learn.cardsDue')} />
            <Stat n={s.certificates.length} label={t('dash.certificates')} />
          </div>
        </Card>
      </div>
      <Tabs value={lang} onChange={setLang} tabs={langs.data.languages.map((l) => ({ value: l.code, label: l.native?.[t.lang] || l.name }))} />
      {!path.data ? <Loading /> : (
        <div className="stack">
          {path.data.levels.map((lv) => {
            const lessons = lv.units.flatMap((u) => u.lessons);
            const done = lessons.filter((l) => l.score != null).length;
            return (
              <Card key={lv.level}>
                <div className="row row--between" style={{ marginBottom: '1.25rem' }}>
                  <div className="row" style={{ gap: '1.25rem' }}>
                    <Ring value={(done / lessons.length) * 100} size={64}><span className="num" style={{ fontSize: '1.1rem' }}>{lv.level}</span></Ring>
                    <div>
                      <p className="micro muted">{t('learn.level')} {lv.level} · {done}/{lessons.length} {t('learn.lessons')}</p>
                      <h2 className="card-title">{lv.units[0].title[t.lang] || lv.units[0].title.en}</h2>
                    </div>
                  </div>
                  {lv.certified && <Pill tone="strong">{t('learn.certified')} · ORBE</Pill>}
                </div>
                <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                  {lessons.map((l, i) => (
                    <a key={l.id} className="kanban-card" style={{ background: l.score != null ? 'var(--bone)' : 'var(--white)', borderColor: 'var(--rule)', padding: '1.1rem' }} {...linkProps(`/app/licao/${l.id}`)}>
                      <span className="row row--between"><CatIcon cat={l.topic} size={34} /><span className="micro muted num">{String(i + 1).padStart(2, '0')}</span></span>
                      <strong className="serif" style={{ fontWeight: 400, fontSize: '1.15rem', marginTop: '0.4rem' }}>{l.title[t.lang] || l.title.en}</strong>
                      <span className="small muted">{l.vocabCount} {t('learn.vocab').toLowerCase()} · {l.score != null ? `${t('learn.score')} ${l.score}%` : t('learn.start')}</span>
                    </a>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

/* ---------------------------------------------------------- Lesson player */
function Exercise({ ex, speech, value, onChange, result }) {
  const t = useT();
  const locked = !!result;
  const optClass = (i) => `chip ${value === i ? 'is-on' : ''}`;
  if (ex.type === 'vocab') {
    return (
      <div className="stack">
        <p className="micro muted">{t('learn.chooseWord')}</p>
        <p className="serif" style={{ fontSize: '1.6rem', fontWeight: 300 }}>« {ex.prompt[t.lang] || ex.prompt.en} »</p>
        <div className="chips-row">{ex.options.map((o, i) => <button key={o} type="button" disabled={locked} className={optClass(i)} onClick={() => onChange(i)}>{o}</button>)}</div>
      </div>
    );
  }
  if (ex.type === 'listen') {
    return (
      <div className="stack">
        <p className="micro muted">{t('learn.chooseMeaning')}</p>
        <div><Button variant="line" icon={<Speaker />} onClick={() => speak(ex.say, speech)}>{t('learn.listen')}</Button></div>
        <div className="stack" style={{ gap: '0.5rem' }}>{ex.options.map((o, i) => <button key={i} type="button" disabled={locked} className={optClass(i)} style={{ textAlign: 'left', borderRadius: 12, padding: '0.6rem 1rem', height: 'auto' }} onClick={() => onChange(i)}>{o[t.lang] || o.en}</button>)}</div>
      </div>
    );
  }
  if (ex.type === 'choice') {
    return (
      <div className="stack">
        <p className="serif" style={{ fontSize: '1.4rem', fontWeight: 300 }}>{ex.q[t.lang] || ex.q.en}</p>
        <div className="chips-row">{ex.options.map((o, i) => <button key={o} type="button" disabled={locked} className={optClass(i)} onClick={() => onChange(i)}>{o}</button>)}</div>
      </div>
    );
  }
  if (ex.type === 'fill') {
    const [a, b] = ex.text.split('___');
    return (
      <div className="stack">
        <p className="micro muted">{t('learn.fillBlank')}</p>
        <p className="serif" style={{ fontSize: '1.5rem', fontWeight: 300 }}>{a}<span style={{ borderBottom: '1px solid', padding: '0 .4em', color: 'var(--earth)' }}>{value || '  '}</span>{b}</p>
        <div className="chips-row">{ex.options.map((o) => <button key={o} type="button" disabled={locked} className={`chip ${value === o ? 'is-on' : ''}`} onClick={() => onChange(o)}>{o}</button>)}</div>
      </div>
    );
  }
  if (ex.type === 'order') {
    const picked = value || [];
    const remaining = ex.words.map((w, i) => ({ w, i })).filter(({ i }) => !picked.some((p) => p.i === i));
    return (
      <div className="stack">
        <p className="micro muted">{t('learn.orderWords')}</p>
        <div style={{ minHeight: 56, padding: '0.75rem 0', borderBottom: '1px solid var(--ink)' }} className="chips-row">
          {picked.map((p) => <button key={p.i} type="button" disabled={locked} className="chip is-on" onClick={() => onChange(picked.filter((x) => x.i !== p.i))}>{p.w}</button>)}
        </div>
        <div className="chips-row">{remaining.map((r) => <button key={r.i} type="button" disabled={locked} className="chip" onClick={() => onChange([...picked, r])}>{r.w}</button>)}</div>
      </div>
    );
  }
  if (ex.type === 'match') {
    const map = value || Array(ex.left.length).fill(null);
    const [sel, setSel] = [ex._sel, ex._setSel];
    return (
      <div className="stack">
        <p className="micro muted">{t('learn.matchPairs')}</p>
        <div className="grid-form">
          <div className="stack" style={{ gap: '0.5rem' }}>
            {ex.left.map((l, i) => (
              <button key={l} type="button" disabled={locked} className={`chip ${sel === i ? 'is-on' : ''}`} style={{ justifyContent: 'space-between', display: 'flex', alignItems: 'center' }} onClick={() => setSel(i)}>
                <span>{l}</span><span className="num muted">{map[i] != null ? map[i] + 1 : ''}</span>
              </button>
            ))}
          </div>
          <div className="stack" style={{ gap: '0.5rem' }}>
            {ex.right.map((r, j) => (
              <button key={j} type="button" disabled={locked || sel == null} className={`chip ${map.includes(j) ? 'is-on' : ''}`} style={{ textAlign: 'left' }}
                onClick={() => { const next = map.map((x) => (x === j ? null : x)); next[sel] = j; onChange(next); setSel(null); }}>
                <span className="num muted">{j + 1}.</span> {r[t.lang] || r.en}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return null;
}

function Recorder({ lessonId }) {
  const t = useT();
  const toast = useToast();
  const [rec, setRec] = useState(null);
  const [url, setUrl] = useState(null);
  const chunks = useRef([]);
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && navigator.mediaDevices?.getUserMedia;
  if (!supported) return <p className="small muted">{t('learn.mic')}</p>;
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => chunks.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunks.current, { type: mr.mimeType || 'audio/webm' });
        setUrl(URL.createObjectURL(blob));
        const form = new FormData();
        form.append('audio', blob, 'speaking.webm');
        form.append('lessonId', lessonId);
        try {
          await api.upload('/learn/recordings', form);
          toast(t('learn.recorded'));
        } catch {
          toast(t('common.error'), 'bad');
        }
      };
      mr.start();
      setRec(mr);
    } catch {
      toast(t('learn.mic'), 'bad');
    }
  };
  const stop = () => {
    rec?.stop();
    setRec(null);
  };
  return (
    <div className="row">
      {rec ? <Button variant="danger" onClick={stop}>■ {t('learn.stop')}</Button> : <Button variant="line" onClick={start}>● {t('learn.record')}</Button>}
      {url && <audio controls src={url} />}
    </div>
  );
}

export function Lesson({ id }) {
  const t = useT();
  const { data, error, reload } = useApi(`/learn/lesson/${id}`);
  const [answers, setAnswers] = useState([]);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [sel, setSel] = useState(null);
  useEffect(() => { setAnswers([]); setStep(0); setResult(null); }, [id]);
  const exs = useMemo(() => data?.exercises || [], [data]);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const lang = data.language;
  const total = exs.length;
  const ex = exs[step];
  const submit = async () => {
    const payload = exs.map((e, i) => (e.type === 'order' ? (answers[i] || []).map((p) => p.w) : answers[i]));
    setResult(await api.post(`/learn/lesson/${id}/submit`, { answers: payload }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageHead kicker={`${lang.toUpperCase()} · ${data.level}`} title={data.title[t.lang] || data.title.en} lead={data.intro[t.lang] || data.intro.en}
        actions={<a className="ab ab--line" {...linkProps('/app/linguas')}><span>{t('learn.backToPath')}</span></a>} />
      {result && (
        <Card tone={result.passed ? 'ink' : 'bone'} className="mt-1" title={result.passed ? t('learn.passed') : t('learn.result')}>
          <div className="row" style={{ gap: '2rem' }}>
            <Ring value={result.score} size={96} />
            <div className="stack" style={{ gap: '0.5rem' }}>
              <p>{result.passed ? '' : t('learn.notPassed')}</p>
              {result.certificate && <p className="note" style={{ color: 'var(--ink)' }}>{t('learn.newCert', { level: result.certificate.level })} <span className="num">{result.certificate.code}</span></p>}
              <div className="row">
                <Button variant={result.passed ? 'light' : 'solid'} onClick={() => { setResult(null); setAnswers([]); setStep(0); }}>{t('learn.reset')}</Button>
                <Button variant="line" onClick={() => navigate('/app/linguas')}>{t('learn.backToPath')}</Button>
              </div>
            </div>
          </div>
        </Card>
      )}
      <div className="cols mt-2">
        <div className="span-5 stack">
          <Card title={t('learn.vocab')}>
            <ul className="list">
              {data.vocab.map((v) => (
                <li key={v.id} className="list-item">
                  <div className="list-item-main"><span className="list-item-title">{v[lang]}</span><span className="list-item-sub">{v[t.lang === 'pt' ? 'pt' : 'en']}</span></div>
                  <SayButton text={v[lang]} lang={data.speech} />
                </li>
              ))}
            </ul>
          </Card>
          <Card title={t('learn.phrases')} tone="bone">
            <ul className="list">
              {data.phrases.map((p, i) => (
                <li key={i} className="list-item" style={{ alignItems: 'flex-start' }}>
                  <div className="list-item-main"><span className="serif" style={{ fontSize: '1.1rem' }}>{p.t}</span><span className="list-item-sub">{p[t.lang] || p.en}</span></div>
                  <SayButton text={p.t} lang={data.speech} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="span-7 stack">
          <Card title={`${t('learn.practice')} · ${Math.min(step + 1, total)}/${total}`}>
            <div className="bar" style={{ marginBottom: '1.75rem' }}><span style={{ width: `${((step + (result ? 1 : 0)) / total) * 100}%` }} /></div>
            {ex && <Exercise key={step} ex={{ ...ex, _sel: sel, _setSel: setSel }} speech={data.speech} value={answers[step]} onChange={(v) => setAnswers((a) => { const n = [...a]; n[step] = v; return n; })} result={result} />}
            {result && ex && (
              <p className={`mt-2 ${result.results[step].ok ? '' : 'field-error'}`}>
                {result.results[step].ok ? `✓ ${t('learn.correct')}` : `${t('learn.wrong')}${typeof result.results[step].expected === 'string' ? ` — ${t('learn.answer')}: ${result.results[step].expected}` : ''}`}
              </p>
            )}
            <div className="row row--between mt-2">
              <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>{t('common.back')}</Button>
              {step < total - 1 ? (
                <Button arrow onClick={() => setStep((s) => s + 1)}>{t('common.next')}</Button>
              ) : (
                !result && <Button arrow onClick={submit}>{t('learn.finish')}</Button>
              )}
            </div>
          </Card>
          <Card title={t('learn.speaking')} tone="ink">
            <p style={{ color: 'rgba(235,228,215,.85)' }}>{data.speaking.prompt[t.lang] || data.speaking.prompt.en}</p>
            <div className="note mt-1" style={{ color: 'var(--ink)' }}>
              <span className="micro muted">{t('learn.model')}</span>
              <div className="row row--between"><span className="serif" style={{ fontSize: '1.1rem' }}>{data.speaking.model}</span><SayButton text={data.speaking.model} lang={data.speech} /></div>
            </div>
            <div className="mt-2"><Recorder lessonId={id} /></div>
          </Card>
        </div>
      </div>
    </>
  );
}

/* --------------------------------------------------------- Flashcards (SRS) */
export function Flashcards() {
  const t = useT();
  const q = new URLSearchParams(window.location.search);
  const [lang, setLang] = useState(q.get('lingua') || 'en');
  const { data, reload } = useApi(`/learn/flashcards?lang=${lang}`);
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  useEffect(() => { setI(0); setShow(false); }, [data]);
  const card = data?.cards[i];
  const speech = lang === 'fr' ? 'fr-FR' : 'en-GB';
  const grade = async (g) => {
    await api.post('/learn/flashcards/review', { termId: card.term_id, language: lang, grade: g });
    setShow(false);
    if (i + 1 < data.cards.length) setI(i + 1);
    else reload();
  };
  return (
    <>
      <PageHead kicker={t('nav.learn')} title={t('learn.flashcards')} lead={data ? `${data.cards.length} ${t('learn.cardsDue')} · ${data.total}` : ''} actions={<a className="ab ab--line" {...linkProps('/app/linguas')}><span>{t('learn.backToPath')}</span></a>} />
      <Tabs value={lang} onChange={setLang} tabs={[{ value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }]} />
      {!data ? <Loading /> : !card ? <Card><Empty>{t('learn.noCards')}</Empty></Card> : (
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <Card tone={show ? 'bone' : undefined}>
            <div className="stack" style={{ textAlign: 'center', justifyItems: 'center', minHeight: 260, alignContent: 'center' }}>
              <CatIcon cat={card.category} size={48} />
              <p className="micro muted">{card.category}</p>
              <p className="serif" style={{ fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', fontWeight: 300, lineHeight: 1.1 }}>{card[t.lang === 'pt' ? 'pt' : 'en']}</p>
              {show && (
                <div className="row" style={{ justifyContent: 'center' }}>
                  <p className="serif" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', color: 'var(--earth)', fontStyle: 'italic' }}>{card[lang]}</p>
                  <SayButton text={card[lang]} lang={speech} />
                </div>
              )}
            </div>
          </Card>
          <div className="row mt-2" style={{ justifyContent: 'center' }}>
            {!show ? <Button arrow onClick={() => { setShow(true); speak(card[lang], speech); }}>{t('learn.showAnswer')}</Button> : (
              <>
                <Button variant="line" onClick={() => grade(1)}>{t('learn.again')}</Button>
                <Button variant="line" onClick={() => grade(3)}>{t('learn.hard')}</Button>
                <Button onClick={() => grade(4)}>{t('learn.good')}</Button>
                <Button variant="line" onClick={() => grade(5)}>{t('learn.easy')}</Button>
              </>
            )}
          </div>
          <p className="small muted mt-2" style={{ textAlign: 'center' }}>{i + 1} / {data.cards.length}</p>
        </div>
      )}
    </>
  );
}

/* --------------------------------------------------------------- Glossary */
export function Glossary() {
  const t = useT();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const { data } = useApi(`/learn/glossary?q=${encodeURIComponent(q)}${cat ? `&category=${cat}` : ''}`);
  return (
    <>
      <PageHead kicker={t('nav.learn')} title={t('learn.glossary')} lead="English · Português · Français" actions={<a className="ab ab--line" {...linkProps('/app/linguas')}><span>{t('learn.backToPath')}</span></a>} />
      <div className="row" style={{ marginBottom: '1.5rem', alignItems: 'end' }}>
        <Input label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} type="search" />
        <div className="chips-row">
          <button type="button" className={`chip ${!cat ? 'is-on' : ''}`} onClick={() => setCat('')}>{t('learn.allCats')}</button>
          {(data?.categories || []).map((c) => <button key={c} type="button" className={`chip ${cat === c ? 'is-on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      </div>
      {!data ? <Loading /> : (
        <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {data.terms.map((g) => (
            <Card key={g.id}>
              <div className="row row--between"><CatIcon cat={g.category} /><span className="micro muted">{g.category}</span></div>
              <dl className="kv mt-1" style={{ gridTemplateColumns: '2.5rem 1fr auto' }}>
                {[['EN', g.en, 'en-GB'], ['PT', g.pt, 'pt-PT'], ['FR', g.fr, 'fr-FR']].map(([k, v, l]) => (
                  <div key={k} style={{ display: 'contents' }}>
                    <dt className="num">{k}</dt><dd>{v}</dd><dd><SayButton text={v} lang={l} /></dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

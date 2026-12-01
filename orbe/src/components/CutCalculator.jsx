import { useMemo, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useReveal } from '../lib/useReveal.js';
import Lines from './Lines.jsx';
import '../styles/calc.css';

const NPS = [0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24];
// Long-radius take-offs (mm) per inch of NPS
const TAKEOFF = { none: 0, lr90: 38.1, lr45: 15.9 };
const MM_PER_IN = 25.4;

export function cutLength({ c2c, nps, a, b, gap }) {
  const tA = TAKEOFF[a] * nps;
  const tB = TAKEOFF[b] * nps;
  const joints = (a !== 'none' ? 1 : 0) + (b !== 'none' ? 1 : 0);
  const gaps = joints * gap;
  return { cut: c2c - tA - tB - gaps, takeoffs: tA + tB, gaps };
}

/** mm → feet-inches to the nearest 1/16″ */
export function toFtIn(mm) {
  const sixteenths = Math.round((Math.abs(mm) / MM_PER_IN) * 16);
  const ft = Math.floor(sixteenths / 192);
  const rem = sixteenths - ft * 192;
  const inch = Math.floor(rem / 16);
  let frac = rem % 16;
  let den = 16;
  while (frac && frac % 2 === 0) {
    frac /= 2;
    den /= 2;
  }
  return `${mm < 0 ? '−' : ''}${ft}′ ${inch}${frac ? ` ${frac}/${den}` : ''}″`;
}

const fmt = (n, lang) => new Intl.NumberFormat(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(n);

function Fitting({ type }) {
  // tiny schematic of the end fitting
  if (type === 'lr90') return <path d="M0 0 h18 a22 22 0 0 0 22 -22 v-14" />;
  if (type === 'lr45') return <path d="M0 0 h18 l20 -20" />;
  return <path d="M0 0 h18 M18 -8 v16" />;
}

export default function CutCalculator() {
  const { t, lang } = useI18n();
  const root = useRef(null);
  useReveal(root);
  const [unit, setUnit] = useState('mm');
  const [mm, setMm] = useState('1500');
  const [ft, setFt] = useState('4');
  const [inch, setInch] = useState('11');
  const [nps, setNps] = useState(4);
  const [a, setA] = useState('lr90');
  const [b, setB] = useState('lr90');
  const [gap, setGap] = useState('3');

  const c2c = unit === 'mm' ? parseFloat(mm) || 0 : (parseFloat(ft) || 0) * 304.8 + (parseFloat(inch) || 0) * MM_PER_IN;
  const r = useMemo(() => cutLength({ c2c, nps, a, b, gap: parseFloat(gap) || 0 }), [c2c, nps, a, b, gap]);
  const c = t.calc;
  const fittingOptions = [
    ['none', c.none],
    ['lr90', c.lr90],
    ['lr45', c.lr45],
  ];

  return (
    <section ref={root} className="calc section" aria-labelledby="calc-title">
      <div className="wrap grid calc-grid">
        <div className="calc-intro">
          <p className="label" data-reveal="fade">{c.label}</p>
          <h2 id="calc-title" className="h1" data-reveal="lines">
            <Lines lines={c.title} italic={[1]} />
          </h2>
          <p className="calc-lead" data-reveal="fade">{c.lead}</p>
          <p className="micro calc-formula" data-reveal="fade">{c.formula}</p>
        </div>

        <form className="calc-panel" onSubmit={(e) => e.preventDefault()} data-reveal="fade" aria-describedby="calc-out">
          <svg className="calc-diagram" viewBox="0 0 400 90" aria-hidden="true" focusable="false">
            <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
              <g transform="translate(60 60) scale(-1 1)"><Fitting type={a} /></g>
              <g transform="translate(340 60)"><Fitting type={b} /></g>
              <line x1="60" y1="60" x2="340" y2="60" strokeWidth="5" />
              <line x1="42" y1="82" x2="358" y2="82" strokeDasharray="2 4" opacity="0.6" />
            </g>
          </svg>

          <fieldset className="calc-unit">
            <legend className="micro muted">{c.unit}</legend>
            {[['mm', c.mm], ['ftin', c.ftin]].map(([v, label]) => (
              <label key={v} className={`calc-chip ${unit === v ? 'is-on' : ''}`}>
                <input type="radio" name="unit" value={v} checked={unit === v} onChange={() => setUnit(v)} className="sr-only" />
                {label}
              </label>
            ))}
          </fieldset>

          <div className="calc-fields">
            {unit === 'mm' ? (
              <div className="field calc-wide">
                <label htmlFor="c2c">{c.c2c} (mm)</label>
                <input id="c2c" inputMode="decimal" value={mm} onChange={(e) => setMm(e.target.value.replace(',', '.'))} />
              </div>
            ) : (
              <div className="calc-wide calc-ftin">
                <div className="field">
                  <label htmlFor="c2c-ft">{c.c2c} ({c.feet})</label>
                  <input id="c2c-ft" inputMode="numeric" value={ft} onChange={(e) => setFt(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="c2c-in">{c.inches}</label>
                  <input id="c2c-in" inputMode="decimal" value={inch} onChange={(e) => setInch(e.target.value.replace(',', '.'))} />
                </div>
              </div>
            )}
            <div className="field">
              <label htmlFor="nps">{c.nps}</label>
              <select id="nps" value={nps} onChange={(e) => setNps(parseFloat(e.target.value))}>
                {NPS.map((n) => (
                  <option key={n} value={n}>{n}″</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="gap">{c.gap}</label>
              <input id="gap" inputMode="decimal" value={gap} onChange={(e) => setGap(e.target.value.replace(',', '.'))} />
            </div>
            <div className="field">
              <label htmlFor="end-a">{c.end1}</label>
              <select id="end-a" value={a} onChange={(e) => setA(e.target.value)}>
                {fittingOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="end-b">{c.end2}</label>
              <select id="end-b" value={b} onChange={(e) => setB(e.target.value)}>
                {fittingOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>

          <output id="calc-out" className="calc-out" htmlFor="c2c nps gap end-a end-b" aria-live="polite">
            <span className="micro muted">{c.result}</span>
            <span className="calc-result num">
              {fmt(r.cut, lang)}<small> mm</small>
            </span>
            <span className="calc-sub num">
              {toFtIn(r.cut)} · {c.takeoff} {fmt(r.takeoffs, lang)} mm · {c.gaps} {fmt(r.gaps, lang)} mm
            </span>
            {r.cut < 0 && <span className="field-error">{c.invalid}</span>}
          </output>
        </form>
      </div>
    </section>
  );
}

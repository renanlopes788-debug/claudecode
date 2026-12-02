import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { makeT } from './strings.js';
import { Arrow, Close } from '../components/Icons.jsx';
import { STATIC_PREVIEW } from '../lib/router.js';
import { api, fileUrl } from './api.js';

/* ------------------------------------------------------------------ i18n */
export function useT() {
  const { lang } = useI18n();
  return useMemo(() => {
    const t = makeT(lang);
    t.lang = lang === 'fr' ? 'en' : lang;
    t.locale = lang === 'pt' ? 'pt-PT' : lang;
    return t;
  }, [lang]);
}

export const fmtDate = (d, locale, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  d ? new Intl.DateTimeFormat(locale, opts).format(new Date(d)) : '—';
export const fmtRel = (d, locale) => {
  if (!d) return '';
  const diff = (new Date(d) - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const abs = Math.abs(diff);
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day');
  return fmtDate(d, locale);
};

/** Human message for an API error. */
export function errorMessage(t, error) {
  if (!error) return null;
  const msg = t(`errors.${error.code}`);
  return msg.startsWith('errors.') ? t('common.error') : msg;
}

/* ---------------------------------------------------------------- basics */
export function Button({ variant = 'solid', size, icon, arrow, children, className = '', ...rest }) {
  return (
    <button type="button" className={`ab ab--${variant} ${size ? `ab--${size}` : ''} ${className}`} {...rest}>
      {icon}
      {children && <span>{children}</span>}
      {arrow && <Arrow />}
    </button>
  );
}

export function LinkButton({ variant = 'line', children, arrow = true, ...rest }) {
  return (
    <a className={`ab ab--${variant}`} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </a>
  );
}

export function PageHead({ kicker, title, lead, actions }) {
  return (
    <header className="ph">
      <div className="ph-text">
        {kicker && <p className="label ph-kicker">{kicker}</p>}
        <h1 className="ph-title">{title}</h1>
        {lead && <p className="ph-lead">{lead}</p>}
      </div>
      {actions && <div className="ph-actions">{actions}</div>}
    </header>
  );
}

export function Card({ title, kicker, action, children, className = '', tone }) {
  return (
    <section className={`card ${tone ? `card--${tone}` : ''} ${className}`}>
      {(title || action) && (
        <header className="card-head">
          <div>
            {kicker && <p className="micro muted">{kicker}</p>}
            {title && <h2 className="card-title">{title}</h2>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/** Progress ring — echoes the ORBE logo ring. */
export function Ring({ value = 0, size = 96, stroke = 3, label, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={label ? `${label}: ${Math.round(value)}%` : `${Math.round(value)}%`}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ring-grad)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, value) / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)' }}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3A7FD5" />
            <stop offset="0.45" stopColor="#0B1F44" />
          </linearGradient>
        </defs>
      </svg>
      <div className="ring-in">{children ?? <span className="num">{Math.round(value)}</span>}</div>
    </div>
  );
}

export function Stat({ n, label, hint }) {
  return (
    <div className="stat">
      <span className="stat-n num">{n}</span>
      <span className="stat-l">{label}</span>
      {hint && <span className="stat-h micro muted">{hint}</span>}
    </div>
  );
}

const TONES = {
  sent: 'neutral', queued: 'neutral', viewed: 'info', interested: 'good', interview: 'good', hired: 'strong', declined: 'muted', failed: 'bad',
  new: 'neutral', contacted: 'info', lost: 'muted', ready: 'good', pending: 'neutral', open: 'good', paused: 'warn', closed: 'muted',
};
export function Pill({ tone, status, children }) {
  return <span className={`pill pill--${tone || TONES[status] || 'neutral'}`}>{children}</span>;
}

export function Empty({ children, action }) {
  return (
    <div className="empty">
      <span className="empty-ring" aria-hidden="true" />
      <p>{children}</p>
      {action}
    </div>
  );
}

export function Loading() {
  const t = useT();
  return (
    <div className="loading" role="status">
      <span className="loading-ring" aria-hidden="true" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  const t = useT();
  if (!error) return null;
  return (
    <div className="errbox" role="alert">
      <p>{errorMessage(t, error)}</p>
      {onRetry && <Button variant="line" size="sm" onClick={onRetry}>{t('common.retry')}</Button>}
    </div>
  );
}

/* ----------------------------------------------------------------- forms */
export function Field({ label, hint, error, children, className = '', id: forcedId }) {
  const auto = useId();
  const id = forcedId || auto;
  const child = typeof children === 'function' ? children({ id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? `${id}-e` : hint ? `${id}-h` : undefined }) : children;
  return (
    <div className={`af ${className}`}>
      {label && <label htmlFor={id}>{label}</label>}
      {child}
      {hint && !error && <span id={`${id}-h`} className="af-hint">{hint}</span>}
      {error && <span id={`${id}-e`} className="field-error">{error}</span>}
    </div>
  );
}

export function Input({ label, hint, error, className, ...rest }) {
  return <Field label={label} hint={hint} error={error} className={className}>{(a) => <input {...a} {...rest} />}</Field>;
}
export function Textarea({ label, hint, error, className, ...rest }) {
  return <Field label={label} hint={hint} error={error} className={className}>{(a) => <textarea {...a} rows={4} {...rest} />}</Field>;
}
export function Select({ label, hint, error, options, className, placeholder, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(a) => (
        <select {...a} {...rest}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </Field>
  );
}

/** Multi/single choice chips. */
export function Chips({ label, options, value, onChange, multi = true }) {
  const id = useId();
  const sel = multi ? new Set(value || []) : new Set([value]);
  const toggle = (v) => {
    if (!multi) return onChange(v);
    const next = new Set(sel);
    next.has(v) ? next.delete(v) : next.add(v);
    onChange([...next]);
  };
  return (
    <fieldset className="chips">
      {label && <legend id={id}>{label}</legend>}
      <div className="chips-row">
        {options.map((o) => (
          <button key={o.value} type="button" className={`chip ${sel.has(o.value) ? 'is-on' : ''}`} aria-pressed={sel.has(o.value)} onClick={() => toggle(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }) {
  const id = useId();
  return (
    <div className="toggle-row">
      <button id={id} type="button" role="switch" aria-checked={!!checked} className={`toggle ${checked ? 'is-on' : ''}`} onClick={() => onChange(!checked)} disabled={disabled}>
        <span className="toggle-knob" />
      </button>
      <label htmlFor={id}>
        {label}
        {hint && <span className="af-hint">{hint}</span>}
      </label>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tb) => (
        <button key={tb.value} role="tab" type="button" aria-selected={value === tb.value} className={`tab ${value === tb.value ? 'is-on' : ''}`} onClick={() => onChange(tb.value)}>
          {tb.label}
          {tb.count != null && <span className="tab-count num">{tb.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- modal */
export function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef(null);
  const last = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    last.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => ref.current?.querySelector('input, select, textarea, button')?.focus());
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const f = [...ref.current.querySelectorAll('a[href], button:not([disabled]), input, select, textarea')];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      last.current?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <h2 className="card-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Close /></button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- toasts */
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, tone = 'good') => {
    const id = Math.random().toString(36).slice(2);
    setItems((x) => [...x, { id, text, tone }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={`toast toast--${i.tone}`}>{i.text}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

/** Simple data table with responsive stacking. */
export function Table({ columns, rows, empty, rowKey = (r) => r.id, onRow }) {
  if (!rows?.length) return <Empty>{empty}</Empty>;
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} style={c.width ? { width: c.width } : undefined}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)} className={onRow ? 'is-click' : ''} onClick={onRow ? () => onRow(r) : undefined}>
              {columns.map((c) => <td key={c.key} data-label={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------- documents and frames */
/** An HTML document from the API (CV web version, email) in a sandboxed frame. */
export function HtmlFrame({ apiPath, title, className, style }) {
  const [doc, setDoc] = useState('');
  useEffect(() => {
    if (!STATIC_PREVIEW) return undefined;
    let on = true;
    api.get(apiPath).then((h) => on && setDoc(h)).catch(() => on && setDoc('<p style="font-family:sans-serif">—</p>'));
    return () => { on = false; };
  }, [apiPath]);
  if (!STATIC_PREVIEW) return <iframe className={className} style={style} title={title} src={`/api${apiPath}`} sandbox="allow-same-origin" />;
  return <iframe className={className} style={style} title={title} srcDoc={doc} sandbox="allow-same-origin" />;
}

/**
 * Link to a file. With the server: a normal link. In the static demo: an HTML version opens
 * in a panel (CVs), a JSON export is shown, a bundled file opens, anything else explains why not.
 */
export function DocLink({ href, htmlPath, jsonPath, className = 'link', children, download, newTab = true }) {
  const t = useT();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [json, setJson] = useState(null);
  if (!STATIC_PREVIEW) return <a className={className} href={href} {...(download ? { download: true } : {})} {...(newTab ? { target: '_blank', rel: 'noreferrer' } : {})}>{children}</a>;
  const local = fileUrl(href);
  if (local) return <a className={className} href={local} target="_blank" rel="noreferrer">{children}</a>;
  const onClick = async () => {
    if (htmlPath) return setOpen(true);
    if (jsonPath) {
      setJson(JSON.stringify(await api.get(jsonPath), null, 2));
      return setOpen(true);
    }
    toast(t('errors.demo_unavailable'));
  };
  return (
    <>
      <button type="button" className={className} onClick={onClick}>{children}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={typeof children === 'string' ? children : 'ORBE'} wide>
        {htmlPath ? <HtmlFrame apiPath={htmlPath} title="document" className="iframe-cv" /> : <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, maxHeight: '70vh', overflow: 'auto' }}>{json}</pre>}
        <p className="small muted">{t('demo.fileNote')}</p>
      </Modal>
    </>
  );
}

import { useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK } from '../lib/motion.js';
import Picture from '../components/Picture.jsx';
import Lines from '../components/Lines.jsx';
import Logo from '../components/Logo.jsx';
import { LangSwitch } from '../components/Header.jsx';
import { Arrow } from '../components/Icons.jsx';
import '../styles/login.css';

export default function Login({ onBack }) {
  const { t } = useI18n();
  const l = t.login;
  const root = useRef(null);
  const [role, setRole] = useState(0);
  const [show, setShow] = useState(false);
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState(false);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const q = gsap.utils.selector(root);
      gsap.from(q('.login-media img'), { scale: 1.2, duration: 2.4, delay: 0.3 });
      gsap.from(q('.login-title .line > span'), { yPercent: 115, stagger: 0.1, duration: 1.4, delay: 0.45 });
      gsap.from(q('[data-in]'), { y: 24, autoAlpha: 0, stagger: 0.06, duration: 1.1, delay: 0.6 });
    });
    return () => mm.revert();
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) err.email = values.email ? l.invalidEmail : l.required;
    if (!values.password) err.password = l.required;
    setErrors(err);
    setNote(!Object.keys(err).length);
  };

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const back = (e) => {
    e.preventDefault();
    onBack();
  };

  return (
    <main ref={root} className="login" id="conteudo">
      <aside className="login-aside on-dark">
        <Picture name="welder-arc" alt={l.alt} sizes="(min-width: 1024px) 50vw, 100vw" priority className="login-media" />
        <div className="login-aside-content">
          <a href="/" className="login-logo" onClick={back} aria-label={t.nav.home}>
            <Logo decorative />
          </a>
          <p className="login-quote serif" data-in>{t.diff.quote}</p>
        </div>
      </aside>

      <section className="login-main" aria-labelledby="login-title">
        <div className="login-top">
          <a href="/" className="link login-back" onClick={back}>
            <Arrow dir="left" /> {l.back}
          </a>
          <LangSwitch />
        </div>

        <div className="login-body">
          <p className="label" data-in>{l.label}</p>
          <h1 id="login-title" className="h1 login-title">
            <Lines lines={l.title} italic={[1]} />
          </h1>
          <p className="muted login-lead" data-in>{l.lead}</p>

          <form className="login-form" onSubmit={submit} noValidate data-in>
            <div className="login-roles" role="radiogroup" aria-label={l.roleLabel}>
              {l.roles.map((r, i) => (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={role === i}
                  className={`login-role ${role === i ? 'is-on' : ''}`}
                  onClick={() => setRole(i)}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="field">
              <label htmlFor="l-email">{l.email}</label>
              <input
                id="l-email"
                type="email"
                autoComplete="username"
                value={values.email}
                onChange={set('email')}
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={errors.email ? 'l-email-err' : undefined}
              />
              {errors.email && <span id="l-email-err" className="field-error">{errors.email}</span>}
            </div>
            <div className="field">
              <label htmlFor="l-pass">{l.password}</label>
              <div className="login-pass">
                <input
                  id="l-pass"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={set('password')}
                  aria-invalid={errors.password ? 'true' : undefined}
                  aria-describedby={errors.password ? 'l-pass-err' : undefined}
                />
                <button type="button" className="micro login-show" onClick={() => setShow((s) => !s)} aria-pressed={show}>
                  {show ? l.hide : l.show}
                </button>
              </div>
              {errors.password && <span id="l-pass-err" className="field-error">{errors.password}</span>}
            </div>

            <div className="login-row">
              <label className="check">
                <input type="checkbox" />
                <span>{l.remember}</span>
              </label>
              <a href="#" className="link login-small" onClick={(e) => e.preventDefault()}>{l.forgot}</a>
            </div>

            <button type="submit" className="btn btn--solid login-submit">
              {l.submit}
              <Arrow />
            </button>
            {note && <p className="login-note" role="status">{l.preview}</p>}
          </form>

          <p className="login-create" data-in>
            <span className="muted">{l.noAccount}</span>{' '}
            <a href="#" className="link" onClick={(e) => e.preventDefault()}>{l.create}</a>
          </p>
        </div>

        <p className="micro muted login-secure">{l.secure}</p>
      </section>
    </main>
  );
}

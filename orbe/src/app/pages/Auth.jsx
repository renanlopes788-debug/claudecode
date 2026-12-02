import { useEffect, useRef, useState } from 'react';
import Picture from '../../components/Picture.jsx';
import Lines from '../../components/Lines.jsx';
import Logo from '../../components/Logo.jsx';
import { LangSwitch } from '../../components/Header.jsx';
import { Arrow } from '../../components/Icons.jsx';
import { useI18n } from '../../lib/i18n.jsx';
import { linkProps, navigate } from '../../lib/router.js';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Button, Input, errorMessage, useT } from '../ui.jsx';

export function AuthLayout({ image = 'welder-arc', alt = '', children }) {
  const t = useT();
  const { t: site } = useI18n();
  return (
    <main className="auth" id="conteudo">
      <aside className="auth-aside on-dark">
        <Picture name={image} alt={alt} sizes="(min-width: 900px) 50vw, 100vw" priority />
        <div className="auth-aside-in">
          <a href="/" {...linkProps('/')} aria-label="ORBE" style={{ width: 56, height: 56, display: 'block' }}>
            <Logo decorative />
          </a>
          <p className="auth-quote">{site.diff.quote}</p>
        </div>
      </aside>
      <section className="auth-main">
        <div className="auth-top">
          <a className="link small row" {...linkProps('/')}>
            <Arrow dir="left" className="arrow" /> {t('auth.back')}
          </a>
          <LangSwitch />
        </div>
        <div className="auth-body">{children}</div>
        <p className="micro muted" style={{ textAlign: 'center' }}>{t('auth.secure')}</p>
      </section>
    </main>
  );
}

const Title = ({ lines }) => (
  <h1 className="h1">
    <Lines lines={lines} italic={[1]} />
  </h1>
);

function PasswordInput({ label, value, onChange, error, autoComplete = 'current-password', hint }) {
  const t = useT();
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <Input label={label} type={show ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} error={error} hint={hint} />
      <button type="button" className="micro" style={{ position: 'absolute', right: 0, top: '1.9rem', minHeight: 40, color: 'var(--earth)' }} aria-pressed={show} onClick={() => setShow((s) => !s)}>
        {show ? t('auth.hide') : t('auth.show')}
      </button>
    </div>
  );
}

export function LoginPage() {
  const t = useT();
  const { refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mfa, setMfa] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const done = async () => {
    await refresh();
    const next = new URLSearchParams(window.location.search).get('next');
    navigate(next && next.startsWith('/app') ? next : '/app');
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mfa) {
        await api.post('/auth/login/2fa', { code });
        return done();
      }
      const r = await api.post('/auth/login', { email, password });
      if (r.mfaRequired) setMfa(true);
      else await done();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout alt="">
      <p className="label" style={{ color: 'var(--earth)' }}>ORBE</p>
      {mfa ? <h1 className="h2">{t('auth.mfaTitle')}</h1> : <Title lines={t('auth.loginTitle')} />}
      <p className="muted">{mfa ? t('auth.mfaLead') : t('auth.loginLead')}</p>
      <form className="auth-form" onSubmit={submit} noValidate>
        {mfa ? (
          <Input label={t('auth.code')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        ) : (
          <>
            <Input label={t('auth.email')} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            <PasswordInput label={t('auth.password')} value={password} onChange={setPassword} />
            <a className="link small" style={{ justifySelf: 'end' }} {...linkProps('/app/recuperar')}>{t('auth.forgot')}</a>
          </>
        )}
        {error && <p className="field-error" role="alert">{errorMessage(t, error)}</p>}
        <Button type="submit" arrow disabled={busy} style={{ width: '100%', justifyContent: 'space-between' }}>{mfa ? t('auth.verify') : t('auth.submit')}</Button>
      </form>
      <p className="small">
        <span className="muted">{t('auth.noAccount')}</span> <a className="link" {...linkProps('/app/registar')}>{t('auth.create')}</a>
      </p>
      {(import.meta.env.DEV || import.meta.env.VITE_DEMO === '1') && (
        <p className="note small">Demo: joao.silva@orbe.test · recrutement@normandie.test · rh@orbe.test · admin@orbe.test — <span className="num">OrbeDemo#2026</span></p>
      )}
    </AuthLayout>
  );
}

export function RegisterPage() {
  const t = useT();
  const { lang } = useI18n();
  const { refresh } = useAuth();
  const role0 = new URLSearchParams(window.location.search).get('tipo') === 'empresa' ? 'company' : 'professional';
  const [f, setF] = useState({ role: role0, name: '', email: '', password: '', companyName: '', acceptTerms: false, marketing: false });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [devToken, setDevToken] = useState(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }));
  const fieldErr = (k) => (error?.details?.[k] ? t('common.required') : null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api.post('/auth/register', { ...f, locale: lang });
      setDevToken(r.devVerifyToken || null);
      await refresh();
      if (!r.devVerifyToken) navigate('/app');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  if (devToken) {
    return (
      <AuthLayout image="workshop-portrait">
        <h1 className="h2">{t('auth.verifyTitle')}</h1>
        <p className="note">{t('auth.devLink')} <a {...linkProps(`/app/verificar?token=${devToken}`)}>/app/verificar</a></p>
        <Button arrow onClick={() => navigate('/app')}>{t('auth.goApp')}</Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout image="workshop-portrait">
      <Title lines={t('auth.registerTitle')} />
      <p className="muted">{t('auth.registerLead')}</p>
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="seg" role="group" aria-label={t('auth.iam')}>
          {['professional', 'company'].map((r) => (
            <button key={r} type="button" aria-pressed={f.role === r} onClick={() => set('role')(r)}>{t(`roles.${r}`)}</button>
          ))}
        </div>
        <Input label={t('auth.name')} autoComplete="name" value={f.name} onChange={set('name')} error={fieldErr('name')} />
        {f.role === 'company' && <Input label={t('auth.companyName')} autoComplete="organization" value={f.companyName} onChange={set('companyName')} error={fieldErr('companyName')} />}
        <Input label={t('auth.email')} type="email" autoComplete="email" value={f.email} onChange={set('email')} error={fieldErr('email')} />
        <PasswordInput label={t('auth.password')} autoComplete="new-password" value={f.password} onChange={set('password')} hint={t('auth.passwordHint')} />
        <label className="check"><input type="checkbox" checked={f.acceptTerms} onChange={set('acceptTerms')} /><span>{t('auth.acceptTerms')}</span></label>
        <label className="check"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /><span>{t('auth.marketing')}</span></label>
        {error && <p className="field-error" role="alert">{errorMessage(t, error)}</p>}
        <Button type="submit" arrow disabled={busy} style={{ width: '100%', justifyContent: 'space-between' }}>{t('auth.registerSubmit')}</Button>
      </form>
      <p className="small"><span className="muted">{t('auth.haveAccount')}</span> <a className="link" {...linkProps('/entrar')}>{t('auth.submit')}</a></p>
    </AuthLayout>
  );
}

export function VerifyPage() {
  const t = useT();
  const { refresh } = useAuth();
  const [state, setState] = useState('pending');
  const [error, setError] = useState(null);
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return; // tokens are single-use: never submit twice (StrictMode runs effects twice)
    once.current = true;
    const token = new URLSearchParams(window.location.search).get('token');
    api.post('/auth/verify', { token }).then(() => { setState('ok'); refresh(); }).catch((e) => { setError(e); setState('error'); });
  }, [refresh]);
  return (
    <AuthLayout image="piping-stainless">
      <h1 className="h2">{t('auth.verifyTitle')}</h1>
      {state === 'pending' && <p className="muted">{t('auth.verifying')}</p>}
      {state === 'ok' && <><p>{t('auth.verified')}</p><Button arrow onClick={() => navigate('/app')}>{t('auth.goApp')}</Button></>}
      {state === 'error' && <p className="field-error">{errorMessage(t, error)}</p>}
    </AuthLayout>
  );
}

export function ForgotPage() {
  const t = useT();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    const r = await api.post('/auth/forgot', { email }).catch(() => ({}));
    setSent(r);
  };
  return (
    <AuthLayout image="drawings">
      <h1 className="h2">{t('auth.forgotTitle')}</h1>
      <p className="muted">{t('auth.forgotLead')}</p>
      {sent ? (
        <>
          <p className="note">{t('auth.forgotSent')}</p>
          {sent.devResetToken && <p className="note small">{t('auth.devLink')} <a {...linkProps(`/app/redefinir?token=${sent.devResetToken}`)}>/app/redefinir</a></p>}
        </>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <Input label={t('auth.email')} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" arrow style={{ width: '100%', justifyContent: 'space-between' }}>{t('common.send')}</Button>
        </form>
      )}
      <a className="link small" {...linkProps('/entrar')}>{t('common.back')}</a>
    </AuthLayout>
  );
}

export function ResetPage() {
  const t = useT();
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset', { token: new URLSearchParams(window.location.search).get('token'), password });
      setDone(true);
    } catch (err) {
      setError(err);
    }
  };
  return (
    <AuthLayout image="drawings">
      <h1 className="h2">{t('auth.resetTitle')}</h1>
      {done ? (
        <><p>{t('auth.resetDone')}</p><Button arrow onClick={() => navigate('/entrar')}>{t('auth.submit')}</Button></>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <PasswordInput label={t('account.newPassword')} autoComplete="new-password" value={password} onChange={setPassword} hint={t('auth.passwordHint')} />
          {error && <p className="field-error" role="alert">{errorMessage(t, error)}</p>}
          <Button type="submit" arrow style={{ width: '100%', justifyContent: 'space-between' }}>{t('auth.resetSubmit')}</Button>
        </form>
      )}
    </AuthLayout>
  );
}

export function UnsubscribedPage() {
  const t = useT();
  return (
    <AuthLayout image="plant-night">
      <h1 className="h2">ORBE</h1>
      <p>{t('auth.unsubscribed')}</p>
    </AuthLayout>
  );
}

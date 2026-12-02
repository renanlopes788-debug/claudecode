import { useEffect, useRef, useState } from 'react';
import Logo from '../components/Logo.jsx';
import { LangSwitch } from '../components/Header.jsx';
import { linkProps, navigate, STATIC_PREVIEW } from '../lib/router.js';
import { useAuth } from './auth.jsx';
import { api, getDemo } from './api.js';
import { useApi } from './hooks.js';
import { Button, fmtRel, useT, useToast } from './ui.jsx';

export const NAV = {
  professional: [['dashboard', '/app'], ['profile', '/app/perfil'], ['portfolio', '/app/portfolio'], ['cv', '/app/cv'], ['opportunities', '/app/oportunidades'], ['learn', '/app/linguas'], ['library', '/app/biblioteca'], ['tools', '/app/ferramentas'], ['account', '/app/conta']],
  company: [['dashboard', '/app'], ['vacancies', '/app/vagas'], ['candidates', '/app/candidatos'], ['company', '/app/empresa'], ['account', '/app/conta']],
  hr: [['dashboard', '/app'], ['crm', '/app/crm'], ['professionals', '/app/profissionais'], ['sends', '/app/envios'], ['templates', '/app/modelos'], ['library', '/app/biblioteca'], ['account', '/app/conta']],
  admin: [['dashboard', '/app'], ['crm', '/app/crm'], ['professionals', '/app/profissionais'], ['sends', '/app/envios'], ['templates', '/app/modelos'], ['users', '/app/utilizadores'], ['content', '/app/conteudos'], ['audit', '/app/auditoria'], ['mail', '/app/correio'], ['library', '/app/biblioteca'], ['account', '/app/conta']],
};

const Bell = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Zm4 4h4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Burger = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
);

export function notifText(t, n) {
  const p = n.payload || {};
  return t(`notif.${n.type}`, { ...p, language: (p.language || '').toUpperCase() });
}

function Notifications() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { data, reload } = useApi('/me/dashboard');
  const ref = useRef(null);
  const items = data?.notifications || [];
  const unread = items.filter((n) => !n.read_at).length;
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const markRead = async () => {
    await api.post('/me/notifications/read');
    reload();
  };
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="icon-btn" aria-expanded={open} aria-label={`${t('common.notifications')}${unread ? ` (${unread})` : ''}`} onClick={() => setOpen((v) => !v)}>
        <Bell />
        {unread > 0 && <span className="dot">{unread}</span>}
      </button>
      {open && (
        <div className="notif-panel" role="dialog" aria-label={t('common.notifications')}>
          <div className="row row--between" style={{ marginBottom: '0.5rem' }}>
            <strong className="micro">{t('common.notifications')}</strong>
            {unread > 0 && <Button variant="ghost" size="sm" onClick={markRead}>{t('common.markRead')}</Button>}
          </div>
          {items.length === 0 && <p className="muted small">{t('common.none')}</p>}
          {items.map((n) => (
            <div key={n.id} className={`notif-item ${n.read_at ? '' : 'is-unread'}`}>
              {notifText(t, n)}
              <time dateTime={n.created_at}>{fmtRel(n.created_at, t.locale)}</time>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AppShell({ path, title, children }) {
  const t = useT();
  const toast = useToast();
  const { user, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const nav = NAV[user.role] || [];
  const active = nav.slice().sort((a, b) => b[1].length - a[1].length).find(([, href]) => path === href || (href !== '/app' && path.startsWith(`${href}/`)))?.[1]
    ?? (path.startsWith('/app/licao') || path.startsWith('/app/flashcards') || path.startsWith('/app/glossario') ? '/app/linguas' : path.startsWith('/app/candidatos') ? '/app/candidatos' : undefined);
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('');

  useEffect(() => setMenu(false), [path]);

  const resend = async () => {
    try {
      await api.post('/auth/resend-verification');
      toast(t('auth.resent'));
    } catch {
      toast(t('common.error'), 'bad');
    }
  };

  return (
    <div className={`app ${menu ? 'is-menu' : ''}`}>
      <a href="#app-main" className="skip-link">Skip</a>
      <aside className="side on-dark" aria-label="ORBE">
        <a className="side-brand" {...linkProps('/app')} aria-label="ORBE">
          <Logo decorative />
          <span className="side-role">{t(`roles.${user.role}`)}</span>
        </a>
        <nav className="side-nav" aria-label={t('common.menu')}>
          {nav.map(([key, href]) => (
            <a key={href} className="side-link" aria-current={active === href ? 'page' : undefined} {...linkProps(href)}>
              {t(`nav.${key}`)}
            </a>
          ))}
        </nav>
        <div className="side-foot">
          <div className="side-user">
            <span className="avatar" aria-hidden="true">{initials}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div className="micro" style={{ color: 'var(--muted-on-dark)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
            </div>
          </div>
          <LangSwitch />
          <div className="row">
            <a className="link small" {...linkProps('/')}>{t('common.site')}</a>
            <button type="button" className="link small" onClick={async () => { await logout(); navigate('/entrar'); }}>{t('common.logout')}</button>
          </div>
        </div>
      </aside>
      <div className="main">
        <div className="topbar">
          <button type="button" className="icon-btn menu-btn" aria-label={t('common.menu')} aria-expanded={menu} onClick={() => setMenu((v) => !v)}><Burger /></button>
          <span className="topbar-crumb">{title}</span>
          <div className="topbar-actions">
            <Notifications />
          </div>
        </div>
        {STATIC_PREVIEW && (
          <div className="banner" role="note">
            <span>{t('demo.banner')}</span>
            <Button variant="line" size="sm" onClick={async () => { getDemo()?.resetDemo(); await logout(); navigate('/entrar'); }}>{t('demo.reset')}</Button>
          </div>
        )}
        {!user.verified && (
          <div className="banner" role="status">
            <span>{t('auth.unverified')}</span>
            <Button variant="line" size="sm" onClick={resend}>{t('auth.resend')}</Button>
          </div>
        )}
        <main id="app-main" className="content" tabIndex={-1}>{children}</main>
      </div>
      {menu && <div aria-hidden="true" onClick={() => setMenu(false)} style={{ position: 'fixed', inset: 0, zIndex: 90 }} />}
    </div>
  );
}

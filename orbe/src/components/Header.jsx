import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { ScrollTrigger, gsap, getLenis, reducedMotion } from '../lib/motion.js';
import { useCurtain } from './Curtain.jsx';
import Logo from './Logo.jsx';
import Magnetic from './Magnetic.jsx';
import { Arrow } from './Icons.jsx';
import '../styles/header.css';

export const SECTIONS = [
  { id: 'sobre', key: 'about' },
  { id: 'oficios', key: 'trades' },
  { id: 'portfolio', key: 'work' },
  { id: 'plataforma', key: 'services' },
  { id: 'contacto', key: 'contact' },
];

export function LangSwitch({ className = '' }) {
  const { t, lang, setLang, langs } = useI18n();
  const { transition } = useCurtain();
  return (
    <div className={`lang ${className}`} role="group" aria-label={t.nav.language}>
      {langs.map((l, i) => (
        <span key={l.code} className="lang-item">
          {i > 0 && <span className="lang-sep" aria-hidden="true">/</span>}
          <button
            type="button"
            lang={l.html}
            aria-pressed={lang === l.code}
            aria-label={l.name}
            className={`lang-btn ${lang === l.code ? 'is-active' : ''}`}
            onClick={() => lang !== l.code && transition(() => setLang(l.code))}
          >
            {l.label}
          </button>
        </span>
      ))}
    </div>
  );
}

export default function Header({ onSection, onLogin, active }) {
  const { t } = useI18n();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        setSolid(y > window.innerHeight * 0.82);
        setHidden(self.direction === 1 && y > window.innerHeight * 0.5);
      },
    });
    return () => st.kill();
  }, []);

  // Mobile menu: lock scroll, animate links, close on Escape
  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      if (!reducedMotion()) {
        gsap.fromTo(
          menuRef.current.querySelectorAll('.menu-link > span'),
          { yPercent: 110 },
          { yPercent: 0, duration: 1.1, stagger: 0.06, delay: 0.25, ease: 'expo.out' }
        );
      }
      menuRef.current.querySelector('a, button')?.focus();
    } else {
      lenis?.start();
      document.body.style.overflow = '';
    }
    const onKey = (e) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    onSection(id);
  };

  return (
    <header className={`header ${solid ? 'is-solid' : ''} ${hidden && !open ? 'is-hidden' : ''} ${open ? 'is-open' : ''}`}>
      <div className="header-inner wrap">
        <a href="/" className="header-logo" aria-label={t.nav.home} onClick={go(null)}>
          <Logo decorative />
          <span className="sr-only">ORBE</span>
        </a>

        <nav className="header-nav" aria-label="Principal">
          <ul>
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="link" aria-current={active === s.id ? 'true' : undefined} onClick={go(s.id)}>
                  <span className="header-idx num">0{i + 1}</span>
                  {t.nav[s.key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <LangSwitch className="header-lang" />
          <Magnetic strength={0.25}>
            <a href="/entrar" className="btn header-login" onClick={(e) => { e.preventDefault(); onLogin(); }}>
              {t.nav.login}
              <Arrow />
            </a>
          </Magnetic>
          <button
            ref={toggleRef}
            type="button"
            className="header-toggle"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? t.nav.close : t.nav.menu}</span>
            <span className="header-toggle-lines" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id="menu" ref={menuRef} className="menu on-dark" hidden={!open}>
        <nav className="menu-inner wrap" aria-label="Menu">
          <ol>
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="menu-link" onClick={go(s.id)}>
                  <span>
                    <small className="num">0{i + 1}</small>
                    {t.nav[s.key]}
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <div className="menu-foot">
            <LangSwitch />
            <a href="/entrar" className="btn btn--light" onClick={(e) => { e.preventDefault(); setOpen(false); onLogin(); }}>
              {t.nav.login}
              <Arrow />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

import { useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK } from '../lib/motion.js';
import { useReveal } from '../lib/useReveal.js';
import { Wordmark } from './Logo.jsx';
import { SECTIONS, LangSwitch } from './Header.jsx';
import { CONTACT_EMAIL } from './Contact.jsx';
import { Arrow } from './Icons.jsx';
import '../styles/footer.css';

const SOCIAL = [
  ['LinkedIn', 'https://www.linkedin.com/'],
  ['Instagram', 'https://www.instagram.com/'],
  ['YouTube', 'https://www.youtube.com/'],
];

function Newsletter() {
  const { t } = useI18n();
  const n = t.footer.newsletter;
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');
  const submit = (e) => {
    e.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'ok' : 'invalid');
  };
  return (
    <form className="nl" onSubmit={submit} noValidate>
      <h3 className="h3"><em>{n.title}</em></h3>
      <p className="muted">{n.text}</p>
      {state === 'ok' ? (
        <p className="nl-ok" role="status">{n.ok}</p>
      ) : (
        <>
          <div className="nl-row">
            <label htmlFor="nl-email" className="sr-only">{n.placeholder}</label>
            <input
              id="nl-email"
              type="email"
              autoComplete="email"
              placeholder={n.placeholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={state === 'invalid' ? 'true' : undefined}
              aria-describedby={state === 'invalid' ? 'nl-err' : undefined}
            />
            <button type="submit" className="nl-btn" aria-label={n.cta}>
              <span>{n.cta}</span>
              <Arrow />
            </button>
          </div>
          {state === 'invalid' && <span id="nl-err" className="field-error">{n.invalid}</span>}
        </>
      )}
    </form>
  );
}

export default function Footer({ onSection }) {
  const { t } = useI18n();
  const root = useRef(null);
  useReveal(root);

  // Wordmark letters rise one by one as the footer arrives.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(root.current.querySelectorAll('.wm-letter'), {
        yPercent: 60,
        opacity: 0,
        stagger: 0.08,
        duration: 1.6,
        scrollTrigger: { trigger: root.current.querySelector('.footer-wm'), start: 'top 95%', once: true },
      });
    });
    return () => mm.revert();
  }, []);

  const go = (id) => (e) => {
    e.preventDefault();
    onSection(id);
  };

  return (
    <footer ref={root} className="footer">
      <div className="wrap">
        <div className="grid footer-top">
          <p className="footer-tagline h2" data-reveal="fade">{t.footer.tagline}</p>
          <div className="footer-nl" data-reveal="fade">
            <Newsletter />
          </div>
        </div>

        <div className="grid footer-cols">
          <nav className="footer-col" aria-label={t.footer.navTitle}>
            <h3 className="micro muted">{t.footer.navTitle}</h3>
            <ul>
              {SECTIONS.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="link" onClick={go(s.id)}>{t.nav[s.key]}</a></li>
              ))}
            </ul>
          </nav>
          <div className="footer-col">
            <h3 className="micro muted">{t.footer.legalTitle}</h3>
            <ul>
              {t.footer.legal.map((l) => (
                <li key={l}><a href="#" className="link" onClick={(e) => e.preventDefault()}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h3 className="micro muted">{t.footer.socialTitle}</h3>
            <ul>
              {SOCIAL.map(([name, href]) => (
                <li key={name}>
                  <a href={href} className="link" target="_blank" rel="noopener noreferrer">
                    {name} <span className="sr-only">(nova janela)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col footer-col--contact">
            <h3 className="micro muted">{t.nav.contact}</h3>
            <a href={`mailto:${CONTACT_EMAIL}`} className="link">{CONTACT_EMAIL}</a>
            <span className="muted">{t.footer.location}</span>
            <LangSwitch className="footer-lang" />
          </div>
        </div>

        <div className="footer-wm">
          <Wordmark title="ORBE" />
        </div>

        <div className="footer-bar">
          <span className="micro">© {new Date().getFullYear()} ORBE. {t.footer.rights}</span>
          <span className="micro muted">{t.footer.credits}</span>
          <button type="button" className="micro footer-top-btn" onClick={go(null)}>
            {t.footer.top} <Arrow dir="up" />
          </button>
        </div>
      </div>
    </footer>
  );
}

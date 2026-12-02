import { useLayoutEffect, useRef } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK } from '../lib/motion.js';
import { useCurtain } from './Curtain.jsx';
import Picture from './Picture.jsx';
import Lines from './Lines.jsx';
import Magnetic from './Magnetic.jsx';
import { Arrow } from './Icons.jsx';
import '../styles/hero.css';

export default function Hero({ onSection, onLogin }) {
  const { t } = useI18n();
  const { ready } = useCurtain();
  const root = useRef(null);

  // Hide entrance targets before first paint, so nothing flashes under the curtain.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.set(root.current.querySelectorAll('.hero-title .line > span'), { yPercent: 115 });
      gsap.set(root.current.querySelectorAll('[data-hero-fade]'), { autoAlpha: 0, y: 24 });
      gsap.set(root.current.querySelector('.hero-media'), { scale: 1.22 });
    });
    return () => mm.revert();
  }, []);

  // Entrance once the intro curtain lifts, then scroll-linked parallax.
  useLayoutEffect(() => {
    if (!ready) return undefined;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const q = gsap.utils.selector(root);
      gsap
        .timeline()
        .to(q('.hero-media'), { scale: 1, duration: 2.6, ease: 'expo.out' }, 0)
        .to(q('.hero-title .line > span'), { yPercent: 0, duration: 1.5, stagger: 0.1, ease: 'expo.out' }, 0.15)
        .to(q('[data-hero-fade]'), { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, 0.6);

      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(q('.hero-media-wrap'), { yPercent: 22, ease: 'none', scrollTrigger: st });
      gsap.to(q('.hero-content'), { yPercent: -18, autoAlpha: 0.15, ease: 'none', scrollTrigger: st });
      gsap.to(q('.hero-shade'), { opacity: 1, ease: 'none', scrollTrigger: st });
    });
    return () => mm.revert();
  }, [ready]);

  const scrollText = t.hero.scroll.repeat(3);

  return (
    <section ref={root} className="hero on-dark" aria-labelledby="hero-title">
      <div className="hero-media-wrap">
        <Picture name="hero-workshop" alt={t.hero.alt} priority sizes="100vw" className="hero-media" />
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-grain" aria-hidden="true" />

      <div className="hero-content wrap">
        <div className="hero-top">
          <p className="micro" data-hero-fade>{t.hero.index}</p>
          <p className="micro hero-coords" data-hero-fade>
            <span>{t.hero.place}</span>
            <span className="num">38°43′N — 9°08′W</span>
          </p>
        </div>

        <div className="hero-bottom grid">
          <div className="hero-heading">
            <p className="label hero-kicker" data-hero-fade>{t.hero.kicker}</p>
            <h1 id="hero-title" className="display hero-title">
              <Lines lines={t.hero.title} italic={[1]} indent={{ 1: '1.1em' }} />
            </h1>
          </div>

          <div className="hero-aside">
            <p className="hero-lead" data-hero-fade>{t.hero.lead}</p>
            <div className="hero-ctas" data-hero-fade>
              <Magnetic>
                <a href="/app/registar" className="btn btn--light-solid" onClick={(e) => { e.preventDefault(); onLogin(); }}>
                  {t.hero.ctaPro}
                  <Arrow />
                </a>
              </Magnetic>
              <a href="#contacto" className="link hero-link" onClick={(e) => { e.preventDefault(); onSection('contacto'); }}>
                {t.hero.ctaCompany}
              </a>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#sobre"
        className="hero-scroll"
        data-hero-fade
        aria-label={t.nav.about}
        onClick={(e) => { e.preventDefault(); onSection('sobre'); }}
      >
        <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className="hero-scroll-text">
          <defs>
            <path id="hero-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0" />
          </defs>
          <text>
            <textPath href="#hero-circle" textLength="289">{scrollText}</textPath>
          </text>
        </svg>
        <Arrow dir="down" className="hero-scroll-arrow" />
      </a>
    </section>
  );
}

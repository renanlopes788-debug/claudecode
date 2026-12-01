import { useLayoutEffect, useRef } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK } from '../lib/motion.js';
import { useReveal } from '../lib/useReveal.js';
import Picture from './Picture.jsx';
import '../styles/intro.css';

export default function Intro() {
  const { t, lang } = useI18n();
  const root = useRef(null);
  useReveal(root);

  // Statement lights up word by word as it scrolls through the viewport; images drift.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q('.intro-statement .w'),
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: q('.intro-statement')[0], start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
        }
      );
      q('[data-speed]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 0 },
          {
            yPercent: parseFloat(el.dataset.speed) * -100,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      });
    });
    return () => mm.revert();
  }, [lang]);

  const words = t.intro.statement.split(' ');

  return (
    <section ref={root} id="sobre" className="intro section" aria-labelledby="intro-title">
      <div className="wrap">
        <div className="grid intro-head">
          <p className="label intro-label" data-reveal="fade">
            <span className="num">(01)</span> {t.intro.label}
          </p>
          <h2 id="intro-title" className="intro-statement serif">
            {words.map((w, i) => (
              <span className="w" key={`${lang}-${i}`}>
                {w}{' '}
              </span>
            ))}
          </h2>
        </div>

        <div className="grid intro-body">
          <div className="intro-col-a">
            <figure className="intro-fig intro-fig--small" data-speed="0.08">
              <Picture name="piping-stainless" alt={t.intro.altB} sizes="(min-width: 1024px) 34vw, 90vw" className="intro-img-small" data-reveal="img" />
              <figcaption className="micro muted">{t.intro.captionB}</figcaption>
            </figure>
            <div className="intro-text">
              {t.intro.body.map((p, i) => (
                <p key={i} data-reveal="fade" data-delay={i * 0.1}>{p}</p>
              ))}
              <div className="intro-mission" data-reveal="fade">
                <span className="micro muted">{t.intro.missionLabel}</span>
                <p className="h3"><em>{t.intro.mission}</em></p>
              </div>
            </div>
          </div>

          <figure className="intro-fig intro-fig--tall" data-speed="-0.06">
            <Picture name="craftsman" alt={t.intro.altA} sizes="(min-width: 1024px) 46vw, 100vw" className="intro-img-tall" data-reveal="img" />
            <figcaption className="micro muted">{t.intro.captionA}</figcaption>
          </figure>
        </div>

        <ul className="intro-stats grid">
          {t.intro.stats.map((s, i) => (
            <li key={i} className="intro-stat" data-reveal="fade" data-delay={i * 0.08}>
              <span className="intro-rule" data-reveal="rule" />
              <span className="intro-stat-n num">{s.n}</span>
              <span className="intro-stat-l">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

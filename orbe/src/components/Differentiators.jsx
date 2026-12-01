import { useLayoutEffect, useRef } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK } from '../lib/motion.js';
import { useReveal } from '../lib/useReveal.js';
import Picture from './Picture.jsx';
import Lines from './Lines.jsx';
import { Ring } from './Icons.jsx';
import '../styles/diff.css';

export default function Differentiators() {
  const { t } = useI18n();
  const root = useRef(null);
  useReveal(root);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const q = gsap.utils.selector(root);
      // Full-bleed band: the image travels slower than the page, the window opens as it enters.
      gsap.fromTo(q('.diff-band-media'), { yPercent: -14 }, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: q('.diff-band')[0], start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.fromTo(q('.diff-band-frame'), { clipPath: 'inset(10% 8% 10% 8%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: q('.diff-band')[0], start: 'top 90%', end: 'top 20%', scrub: true },
      });
      // Ring progress next to each point
      q('.diff-item').forEach((item) => {
        const circle = item.querySelector('.diff-ring circle:last-child');
        if (!circle) return;
        gsap.fromTo(circle, { strokeDashoffset: 113.1 }, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: item, start: 'top 85%', end: 'top 40%', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="diff" aria-labelledby="diff-title">
      <div className="wrap section grid diff-grid">
        <div className="diff-intro">
          <p className="label" data-reveal="fade"><span className="num">(04)</span> {t.diff.label}</p>
          <h2 id="diff-title" className="h1" data-reveal="lines">
            <Lines lines={t.diff.title} italic={[1]} />
          </h2>
          <p className="diff-privacy" data-reveal="fade">
            <Ring className="diff-privacy-ring" progress={1} />
            <span>{t.diff.privacy}</span>
          </p>
        </div>

        <ol className="diff-list">
          {t.diff.items.map((d, i) => (
            <li key={i} className="diff-item" data-reveal="fade">
              <div className="diff-marker">
                <Ring className="diff-ring" progress={0} />
                <span className="num">{i + 1}</span>
              </div>
              <div>
                <h3 className="h3">{d.title}</h3>
                <p className="diff-text">{d.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <figure className="diff-band on-dark">
        <div className="diff-band-frame">
          <Picture name="fabrication-hall" alt={t.diff.alt} sizes="100vw" className="diff-band-media" />
        </div>
        <blockquote className="diff-quote wrap">
          <p className="h1" data-reveal="fade">{t.diff.quote}</p>
          <footer className="micro" data-reveal="fade">— {t.diff.quoteBy}</footer>
        </blockquote>
      </figure>
    </section>
  );
}

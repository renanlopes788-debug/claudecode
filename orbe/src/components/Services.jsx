import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, FINE_POINTER, reducedMotion } from '../lib/motion.js';
import { useReveal } from '../lib/useReveal.js';
import Picture from './Picture.jsx';
import Lines from './Lines.jsx';
import { Arrow } from './Icons.jsx';
import '../styles/services.css';

export default function Services() {
  const { t } = useI18n();
  const root = useRef(null);
  const float = useRef(null);
  const [hover, setHover] = useState(-1);
  const [floatOn, setFloatOn] = useState(false);
  useReveal(root);

  // Desktop: an image follows the pointer over the editorial list.
  useEffect(() => {
    if (!window.matchMedia(FINE_POINTER).matches || window.innerWidth < 1024) return undefined;
    setFloatOn(true);
    const el = float.current;
    const xTo = gsap.quickTo(el, 'x', { duration: reducedMotion() ? 0 : 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: reducedMotion() ? 0 : 0.7, ease: 'power3' });
    const list = root.current.querySelector('.svc-list');
    const move = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    list.addEventListener('pointermove', move);
    return () => list.removeEventListener('pointermove', move);
  }, []);

  return (
    <section ref={root} id="plataforma" className="svc section" aria-labelledby="svc-title">
      <div className="wrap">
        <div className="grid svc-head">
          <div className="svc-head-title">
            <p className="label" data-reveal="fade"><span className="num">(04)</span> {t.services.label}</p>
            <h2 id="svc-title" className="h1" data-reveal="lines">
              <Lines lines={t.services.title} italic={[1]} />
            </h2>
          </div>
          <p className="svc-lead" data-reveal="fade">{t.services.lead}</p>
        </div>

        <ol className="svc-list" onPointerLeave={() => setHover(-1)}>
          {t.services.items.map((s, i) => (
            <li
              key={i}
              className={`svc-row ${hover === i ? 'is-hover' : ''} ${hover > -1 && hover !== i ? 'is-dim' : ''}`}
              onPointerEnter={() => setHover(i)}
            >
              <span className="svc-rule" data-reveal="rule" />
              <div className="svc-row-inner grid" data-reveal="fade">
                <span className="svc-num num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="svc-title h2">{s.title}</h3>
                <div className="svc-body">
                  <Picture name={s.img} alt={s.alt} sizes="90vw" className="svc-inline-img" />
                  <p>{s.text}</p>
                  <ul className="svc-tags" aria-label="Tags">
                    {s.tags.map((tag) => (
                      <li key={tag} className="micro">{tag}</li>
                    ))}
                  </ul>
                </div>
                <span className="svc-arrow" aria-hidden="true"><Arrow dir="ne" /></span>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div ref={float} className={`svc-float ${floatOn && hover > -1 ? 'is-on' : ''}`} aria-hidden="true">
        {floatOn &&
          t.services.items.map((s, i) => (
            <Picture key={s.img} name={s.img} alt="" sizes="360px" className={`svc-float-img ${hover === i ? 'is-active' : ''}`} />
          ))}
      </div>
    </section>
  );
}

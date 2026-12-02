import { useLayoutEffect, useRef } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK, DESKTOP } from '../lib/motion.js';
import { useReveal } from '../lib/useReveal.js';
import Picture from './Picture.jsx';
import Lines from './Lines.jsx';
import '../styles/trades.css';

/** The four launch trades: a moving type band, then an asymmetric row of tall cards. */
export default function Trades() {
  const { t } = useI18n();
  const root = useRef(null);
  useReveal(root);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
      // cards drift at slightly different speeds for depth
      root.current.querySelectorAll('.trade').forEach((el, i) => {
        gsap.fromTo(el, { y: 40 + i * 18 }, {
          y: -(20 + i * 12),
          ease: 'none',
          scrollTrigger: { trigger: root.current.querySelector('.trades-grid'), start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      // the type band follows the scroll direction a little
      gsap.to(root.current.querySelector('.trades-band-track'), {
        xPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  const band = t.trades.marquee.repeat(3);

  return (
    <section ref={root} id="oficios" className="trades" aria-labelledby="trades-title">
      <div className="trades-band" aria-hidden="true">
        <div className="trades-band-track">
          <span>{band}</span>
          <span>{band}</span>
        </div>
      </div>

      <div className="wrap section trades-inner">
        <div className="grid trades-head">
          <div className="trades-head-title">
            <p className="label" data-reveal="fade"><span className="num">(02)</span> {t.trades.label}</p>
            <h2 id="trades-title" className="h1" data-reveal="lines">
              <Lines lines={t.trades.title} italic={[1]} indent={{ 1: '1.2em' }} />
            </h2>
          </div>
          <p className="trades-lead" data-reveal="fade">{t.trades.lead}</p>
        </div>

        <ol className="trades-grid">
          {t.trades.items.map((tr, i) => (
            <li key={tr.img} className={`trade trade--${i}`}>
              <figure className="trade-fig">
                <Picture name={tr.img} alt={tr.alt} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw" className="trade-media" data-reveal="img" />
              </figure>
              <div className="trade-body">
                <span className="trade-idx num" aria-hidden="true">0{i + 1} — 04</span>
                <h3 className="trade-name">{tr.name}</h3>
                <p className="trade-text">{tr.text}</p>
                <ul className="trade-tags">
                  {tr.tags.map((tag) => <li key={tag} className="micro">{tag}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <p className="trades-more micro" data-reveal="fade"><span className="trades-more-ring" aria-hidden="true" />{t.trades.more}</p>
      </div>
    </section>
  );
}

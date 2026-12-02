import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { gsap, MOTION_OK, DESKTOP, getLenis, reducedMotion } from '../lib/motion.js';
import { useReveal } from '../lib/useReveal.js';
import Picture from './Picture.jsx';
import Lines from './Lines.jsx';
import { Arrow, Close } from './Icons.jsx';
import '../styles/portfolio.css';

// Layout rhythm of the horizontal gallery: size + vertical placement per card.
const LAYOUT = ['xl top', 'm bottom', 'tall mid', 'l top', 'm bottom', 'l mid', 'xl top', 'm bottom'];

function Lightbox({ items, index, onClose, onStep, labels }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  const item = items[index];

  useEffect(() => {
    getLenis()?.stop();
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
      if (e.key === 'Tab') {
        const f = ref.current.querySelectorAll('button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      getLenis()?.start();
    };
  }, [onClose, onStep]);

  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const q = gsap.utils.selector(ref);
    gsap.fromTo(q('.lb-media'), { clipPath: 'inset(12% 12% 12% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out' });
    gsap.fromTo(q('.lb-media img'), { scale: 1.2 }, { scale: 1, duration: 1.4, ease: 'expo.out' });
    gsap.fromTo(q('.lb-info > *'), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 1, delay: 0.15 });
  }, [index]);

  return (
    <div ref={ref} className="lb on-dark" role="dialog" aria-modal="true" aria-labelledby="lb-title">
      <div className="lb-media-wrap">
        <Picture key={item.img} name={item.img} alt={item.alt} sizes="(min-width: 1024px) 64vw, 100vw" className="lb-media" />
      </div>
      <div className="lb-info">
        <p className="micro muted num">
          {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </p>
        <h3 id="lb-title" className="h2">{item.title}</h3>
        <dl className="lb-dl">
          <div><dt className="micro muted">{labels.material}</dt><dd>{item.material}</dd></div>
          <div><dt className="micro muted">{labels.scope}</dt><dd>{item.scope}</dd></div>
          <div><dt className="micro muted">{labels.place}</dt><dd>{item.place}</dd></div>
          <div><dt className="micro muted">{labels.year}</dt><dd className="num">{item.year}</dd></div>
        </dl>
        <div className="lb-nav">
          <button type="button" className="lb-btn" onClick={() => onStep(-1)} aria-label="←">
            <Arrow dir="left" />
          </button>
          <button type="button" className="lb-btn" onClick={() => onStep(1)} aria-label="→">
            <Arrow />
          </button>
        </div>
      </div>
      <button ref={closeRef} type="button" className="lb-close" onClick={onClose}>
        <span className="micro">{labels.close}</span>
        <Close className="lb-close-icon" />
      </button>
    </div>
  );
}

export default function Portfolio() {
  const { t } = useI18n();
  const root = useRef(null);
  const track = useRef(null);
  const progress = useRef(null);
  const counter = useRef(null);
  const [open, setOpen] = useState(null);
  const lastFocus = useRef(null);
  const items = t.work.items;
  useReveal(root);

  // Desktop: pin the section and translate the gallery horizontally with the scroll.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
      const el = track.current;
      const inner = el.querySelector('.work-track-inner');
      const distance = () => Math.max(0, inner.offsetWidth - el.clientWidth);
      const tween = gsap.to(inner, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current.querySelector('.work-pin'),
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`;
            if (counter.current) {
              counter.current.textContent = String(Math.min(items.length, Math.floor(self.progress * (items.length - 1)) + 1)).padStart(2, '0');
            }
          },
        },
      });
      // inner parallax for each image while travelling
      el.querySelectorAll('.work-card img').forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: img.closest('.work-card'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, [items.length]);

  const openAt = (i) => (e) => {
    lastFocus.current = e.currentTarget;
    setOpen(i);
  };
  const close = useCallback(() => {
    setOpen(null);
    requestAnimationFrame(() => lastFocus.current?.focus());
  }, []);
  const step = useCallback((d) => setOpen((i) => (i + d + items.length) % items.length), [items.length]);

  return (
    <section ref={root} id="portfolio" className="work on-dark" aria-labelledby="work-title">
      <div className="work-pin">
        <div className="wrap work-head grid">
          <div className="work-head-title">
            <p className="label" data-reveal="fade"><span className="num">(03)</span> {t.work.label}</p>
            <h2 id="work-title" className="h1" data-reveal="lines">
              <Lines lines={t.work.title} italic={[1]} indent={{ 1: '1.4em' }} />
            </h2>
          </div>
          <div className="work-head-aside" data-reveal="fade">
            <p className="work-lead">{t.work.lead}</p>
            <p className="micro muted work-note">{t.work.note}</p>
          </div>
        </div>

        <div ref={track} className="work-track" tabIndex={0} aria-label={t.work.label}>
          <ul className="work-track-inner">
            {items.map((item, i) => (
              <li key={item.img} className={`work-card ${LAYOUT[i % LAYOUT.length]}`}>
                <button type="button" className="work-card-btn" data-cursor={t.cursor.view} onClick={openAt(i)} aria-label={`${t.work.open}: ${item.title}`}>
                  <Picture
                    name={item.img}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 42vw, 82vw"
                    className="work-media"
                  />
                  <span className="work-caption">
                    <span className="micro muted num">{String(i + 1).padStart(2, '0')} — {item.place}</span>
                    <span className="work-title h3">{item.title}</span>
                    <span className="work-spec">{item.material}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="wrap work-foot">
          <span className="micro num"><span ref={counter}>01</span> / {String(items.length).padStart(2, '0')}</span>
          <span className="work-progress" aria-hidden="true"><span ref={progress} /></span>
          <span className="micro muted work-hint">{t.work.drag} →</span>
        </div>
      </div>

      {open !== null && (
        <Lightbox items={items} index={open} onClose={close} onStep={step} labels={t.work} />
      )}
    </section>
  );
}

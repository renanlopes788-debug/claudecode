import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState } from 'react';
import { gsap, reducedMotion, getLenis } from '../lib/motion.js';
import { isAppPath, STATIC_PREVIEW } from '../lib/router.js';
import { useI18n } from '../lib/i18n.jsx';
import Logo from './Logo.jsx';
import '../styles/curtain.css';

/**
 * Page transitions. A bone-coloured curtain carries the ORBE ring:
 *  - on first load it plays the intro (ring draws, counter runs, curtain lifts);
 *  - for page and language changes it covers, swaps content, and lifts again.
 * Consumers read `ready` to start their entrance animations once the intro has lifted.
 */
const CurtainContext = createContext({ ready: true, transition: (fn) => fn() });
export const useCurtain = () => useContext(CurtainContext);

export function CurtainProvider({ children }) {
  const { t } = useI18n();
  const root = useRef(null);
  const ringRef = useRef(null);
  const countRef = useRef(null);
  const [ready, setReady] = useState(false);
  const busy = useRef(false);

  // Intro loader
  useLayoutEffect(() => {
    const el = root.current;
    // The intro plays on the editorial home only; application pages open straight away.
    if (reducedMotion() || (!STATIC_PREVIEW && isAppPath(window.location.pathname))) {
      gsap.set(el, { autoAlpha: 0 });
      setReady(true);
      return undefined;
    }
    getLenis()?.stop();
    const counter = { v: 0 };
    const tl = gsap.timeline({
      defaults: { ease: 'expo.inOut' },
      onComplete: () => {
        gsap.set(el, { autoAlpha: 0 });
        getLenis()?.start();
      },
    });
    tl.fromTo(ringRef.current, { scale: 0.85, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1, ease: 'expo.out' })
      .fromTo('.curtain-ring-draw', { strokeDashoffset: 0 }, { strokeDashoffset: 591, duration: 1.4 }, 0.1)
      .to(counter, {
        v: 100,
        duration: 1.4,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
        },
      }, 0.1)
      .to(ringRef.current, { scale: 0.9, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 1.6)
      .to('.curtain-meta', { autoAlpha: 0, duration: 0.4 }, 1.6)
      .add(() => setReady(true), 1.95)
      .to(el, { yPercent: -100, duration: 1.1 }, 1.9);
    return () => tl.kill();
  }, []);

  const transition = useCallback((swap) => {
    if (busy.current) return;
    const el = root.current;
    if (reducedMotion()) {
      swap();
      return;
    }
    busy.current = true;
    getLenis()?.stop();
    gsap
      .timeline({
        defaults: { ease: 'expo.inOut' },
        onComplete: () => {
          busy.current = false;
          gsap.set(el, { autoAlpha: 0 });
          getLenis()?.start();
        },
      })
      .set(el, { autoAlpha: 1, yPercent: 100 })
      .set(ringRef.current, { autoAlpha: 0, scale: 0.9 })
      .to(el, { yPercent: 0, duration: 0.85 })
      .to(ringRef.current, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out' }, '-=0.25')
      .add(() => swap())
      .to(ringRef.current, { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, '+=0.15')
      .to(el, { yPercent: -100, duration: 0.95 });
  }, []);

  return (
    <CurtainContext.Provider value={{ ready, transition }}>
      {children}
      <div ref={root} className="curtain" aria-hidden="true">
        <div ref={ringRef} className="curtain-ring">
          <Logo decorative className="curtain-logo" />
          <svg className="curtain-ring-svg" viewBox="0 0 200 200" focusable="false">
            <circle className="curtain-ring-draw" cx="100" cy="100" r="94" pathLength="591" />
          </svg>
        </div>
        <div className="curtain-meta">
          <span className="micro">{t.loader}</span>
          <span ref={countRef} className="curtain-count num">000</span>
        </div>
      </div>
    </CurtainContext.Provider>
  );
}

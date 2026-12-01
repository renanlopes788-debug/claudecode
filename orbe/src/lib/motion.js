import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });

/** Media query used with gsap.matchMedia(): animations only run when the user allows motion. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const DESKTOP = '(min-width: 1024px)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Smooth scroll (Lenis) shared instance ------------------------------ */
let lenis = null;
export const setLenis = (instance) => {
  lenis = instance;
};
export const getLenis = () => lenis;

/** Scroll to a section id (or 0 for top), then move focus there for keyboard and screen-reader users. */
export function scrollToTarget(target, { focus = true } = {}) {
  const el = typeof target === 'string' ? document.getElementById(target) : null;
  const done = () => {
    if (focus && el) {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }
  };
  if (lenis) {
    lenis.scrollTo(el || 0, { duration: 1.6, onComplete: done });
  } else {
    (el || document.body).scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    done();
  }
}

export { gsap, ScrollTrigger };

import { useLayoutEffect } from 'react';
import { gsap, MOTION_OK } from './motion.js';

/**
 * Scroll-triggered reveals for every [data-reveal] element inside `scope`.
 *   lines — heading lines rise from a mask     fade — soft rise + fade
 *   img   — clip-path wipe with inner zoom     rule — hairline draws in
 * Content is visible by default; animations only run when motion is allowed.
 */
export function useReveal(scope, deps = []) {
  useLayoutEffect(() => {
    if (!scope.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      scope.current.querySelectorAll('[data-reveal]').forEach((el) => {
        const type = el.dataset.reveal;
        const delay = parseFloat(el.dataset.delay || 0);
        const scrollTrigger = { trigger: el, start: 'top 88%', once: true };
        if (type === 'lines') {
          gsap.from(el.querySelectorAll('.line > span'), {
            yPercent: 115,
            duration: 1.25,
            stagger: 0.085,
            delay,
            scrollTrigger,
          });
        } else if (type === 'fade') {
          gsap.from(el, { y: 32, autoAlpha: 0, duration: 1.2, delay, scrollTrigger });
        } else if (type === 'img') {
          gsap.from(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay, scrollTrigger });
          const img = el.querySelector('img');
          if (img) gsap.from(img, { scale: 1.3, duration: 2.1, delay, scrollTrigger });
        } else if (type === 'rule') {
          gsap.from(el, { scaleX: 0, transformOrigin: '0 50%', duration: 1.5, ease: 'expo.inOut', delay, scrollTrigger });
        }
      });
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

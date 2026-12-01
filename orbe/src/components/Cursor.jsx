import { useEffect, useRef, useState } from 'react';
import { gsap, FINE_POINTER, reducedMotion } from '../lib/motion.js';
import '../styles/cursor.css';

/**
 * Ring cursor (echoes the logo). Desktop + fine pointer + motion allowed only.
 * Elements with data-cursor="Label" expand the ring and show the label.
 */
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [state, setState] = useState({ mode: 'idle', label: '' });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion() || !window.matchMedia(FINE_POINTER).matches) return undefined;
    setEnabled(true);
    document.documentElement.classList.add('has-cursor');

    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' });

    let visible = false;
    const move = (e) => {
      if (!visible) {
        visible = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e) => {
      const labelled = e.target.closest('[data-cursor]');
      if (labelled) return setState({ mode: 'label', label: labelled.dataset.cursor });
      if (e.target.closest('a, button, [role="button"], label, select, summary')) return setState({ mode: 'link', label: '' });
      return setState({ mode: 'idle', label: '' });
    };
    const leaveWindow = () => {
      visible = false;
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.3 });
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.documentElement.addEventListener('pointerleave', leaveWindow);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leaveWindow);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div className={`cursor ${enabled ? '' : 'cursor--off'}`} aria-hidden="true">
      <div ref={ring} className={`cursor-ring is-${state.mode}`}>
        <span className="cursor-label">{state.label}</span>
      </div>
      <div ref={dot} className={`cursor-dot is-${state.mode}`} />
    </div>
  );
}

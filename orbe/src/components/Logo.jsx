import { useId } from 'react';

/*
 * ORBE logo — vector redraw of the supplied mark: a thin deep-navy ring with a
 * soft blue highlight at the upper left, enclosing the "ORBE" wordmark in a
 * light, geometric, rounded monoline. The ring's interior is white, exactly as
 * supplied, which keeps the mark legible on dark backgrounds without recolouring it.
 *
 * To use the official artwork instead, replace the <svg> body below (or return an
 * <img src="/brand/orbe-logo.svg">) — every usage on the site goes through this file.
 */

const NAVY = '#0B1F44';

// Monoline letter paths, drawn on a 200×200 artboard (ring centred at 100,100).
export const WORDMARK_PATHS = [
  // O
  'M27.5 101.6a14.3 14.3 0 1 0 28.6 0a14.3 14.3 0 1 0 -28.6 0',
  // R
  'M67.3 115.9V87.3H80a7.35 7.35 0 0 1 0 14.7H67.3M79.4 102L93 115.9',
  // B
  'M104.3 87.3V115.9H123.6a7.15 7.15 0 0 0 0-14.3H104.3M104.3 87.3H119.6a7.15 7.15 0 0 1 0 14.3',
  // E (three bars, as in the supplied wordmark)
  'M143.8 87.3H170M143.8 101.6H170M143.8 115.9H170',
];

export default function Logo({ className = '', title = 'ORBE', decorative = false }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative ? 'true' : undefined}
      focusable="false"
    >
      <defs>
        <linearGradient id={`ring-${id}`} x1="0.08" y1="0.08" x2="0.92" y2="0.92">
          <stop offset="0" stopColor="#3A7FD5" />
          <stop offset="0.2" stopColor="#1E4E9C" />
          <stop offset="0.42" stopColor={NAVY} />
          <stop offset="1" stopColor={NAVY} />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="96.5" fill="#FFFFFF" />
      <circle cx="100" cy="100" r="94" fill="none" stroke={`url(#ring-${id})`} strokeWidth="4.6" />
      <g fill="none" stroke={NAVY} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
        {WORDMARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** The wordmark on its own (navy, unaltered), cropped to the letters — used large in the footer. */
export function Wordmark({ className = '', title = 'ORBE' }) {
  return (
    <svg className={className} viewBox="25.5 85.4 146.4 32.4" role="img" aria-label={title} focusable="false">
      <g fill="none" stroke={NAVY} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
        {WORDMARK_PATHS.map((d) => (
          <path key={d} d={d} className="wm-letter" />
        ))}
      </g>
    </svg>
  );
}

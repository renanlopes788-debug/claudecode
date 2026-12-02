import { useEffect, useRef, useState } from 'react';
import manifest from '../data/images.json';

// Resolved once at start-up, so images keep working after client-side navigation or under a sub-path.
const BASE = new URL(import.meta.env.BASE_URL, document.baseURI).href;

/**
 * Responsive art-directed image: AVIF → WebP, srcset/sizes, intrinsic size to avoid
 * layout shift, lazy by default, blurred LQIP while loading.
 */
export default function Picture({ name, alt, sizes = '100vw', priority = false, className = '', ...rest }) {
  const m = manifest[name];
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth) setLoaded(true);
  }, [name]);

  if (!m) return null;
  const srcset = (ext) => m.widths.map((w) => `${BASE}img/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallback = m.widths[Math.min(1, m.widths.length - 1)];

  return (
    <div className={`media ${className}`} style={{ backgroundImage: `url(${m.lqip})` }} {...rest}>
      <picture>
        <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
        <img
          ref={ref}
          src={`${BASE}img/${name}-${fallback}.webp`}
          alt={alt}
          width={m.w}
          height={m.h}
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          className={loaded ? 'is-loaded' : ''}
          onLoad={() => setLoaded(true)}
        />
      </picture>
    </div>
  );
}

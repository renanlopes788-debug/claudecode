import { useEffect, useState } from 'react';

/** Minimal router shared by the site and the application. */
export const ROUTES = { home: '/', login: '/entrar', app: '/app' };

/** Paths that belong to the application; everything else shows the editorial site (also when hosted under a sub-path). */
const APP_PATHS = ['/entrar', '/app', '/p', '/design-system'];
export const isAppPath = (path) => APP_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Static preview build (no API server): the whole platform runs in the browser on demo data,
 * and routing happens in memory (the hosting page's address is never changed).
 */
export const STATIC_PREVIEW = import.meta.env.VITE_STATIC_PREVIEW === '1';
const virtual = { path: '/', search: '' };

const listeners = new Set();
export function navigate(to, { replace = false } = {}) {
  const [p, s = ''] = to.split('?');
  if (STATIC_PREVIEW) {
    virtual.path = p;
    virtual.search = s ? `?${s}` : '';
  } else {
    if (to === window.location.pathname + window.location.search) return;
    try {
      window.history[replace ? 'replaceState' : 'pushState']({}, '', to);
    } catch {
      /* sandboxed hosts may refuse history changes; in-app state still switches */
    }
  }
  listeners.forEach((fn) => fn(p));
  window.scrollTo(0, 0);
}

export const currentPath = () => (STATIC_PREVIEW ? virtual.path : window.location.pathname);
/** The current query string (in memory for the static preview). */
export const currentSearch = () => (STATIC_PREVIEW ? virtual.search : window.location.search);
export const queryParam = (k) => new URLSearchParams(currentSearch()).get(k);

export function usePath() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const onPop = () => setPath(currentPath());
    const fn = (p) => setPath(p);
    listeners.add(fn);
    window.addEventListener('popstate', onPop);
    return () => {
      listeners.delete(fn);
      window.removeEventListener('popstate', onPop);
    };
  }, []);
  return path;
}

/** match('/app/crm/:id', '/app/crm/42') → { id: '42' } | null */
export function match(pattern, path) {
  const p = pattern.split('/').filter(Boolean);
  const s = path.split('/').filter(Boolean);
  if (p.length !== s.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(s[i]);
    else if (p[i] !== s[i]) return null;
  }
  return params;
}

/** <a> that navigates client-side. */
export function linkProps(href, onClick) {
  return {
    href: STATIC_PREVIEW ? `#${href}` : href,
    onClick: (e) => {
      if (!STATIC_PREVIEW && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) return;
      e.preventDefault();
      onClick?.(e);
      navigate(href);
    },
  };
}

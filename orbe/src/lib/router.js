import { useEffect, useState } from 'react';

/** Minimal history router shared by the site and the application. */
export const ROUTES = { home: '/', login: '/entrar', app: '/app' };

/** Paths that belong to the application; everything else shows the editorial site (also when hosted under a sub-path). */
const APP_PATHS = ['/entrar', '/app', '/p', '/design-system'];
export const isAppPath = (path) => APP_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

/** Static preview build (no API server): the members area is not available. */
export const STATIC_PREVIEW = import.meta.env.VITE_STATIC_PREVIEW === '1';

const listeners = new Set();
export function navigate(path, { replace = false } = {}) {
  const current = window.location.pathname + window.location.search;
  if (path === current) return;
  try {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
  } catch {
    /* sandboxed hosts may refuse history changes; in-app state still switches */
  }
  listeners.forEach((fn) => fn(path.split('?')[0]));
  window.scrollTo(0, 0);
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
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
    href,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      onClick?.(e);
      navigate(href);
    },
  };
}

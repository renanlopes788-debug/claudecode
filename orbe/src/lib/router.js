import { useEffect, useState } from 'react';

/** Minimal history router: the public site has two pages (home, login). */
export const ROUTES = { home: '/', login: '/entrar' };

const listeners = new Set();
export function navigate(path) {
  if (path === window.location.pathname) return;
  window.history.pushState({}, '', path + window.location.search);
  listeners.forEach((fn) => fn(path));
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    listeners.add(setPath);
    window.addEventListener('popstate', onPop);
    return () => {
      listeners.delete(setPath);
      window.removeEventListener('popstate', onPop);
    };
  }, []);
  return path;
}

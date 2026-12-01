import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import Lenis from 'lenis';
import { I18nProvider, useI18n } from './lib/i18n.jsx';
import { gsap, ScrollTrigger, setLenis, reducedMotion } from './lib/motion.js';
import { navigate, usePath, ROUTES } from './lib/router.js';
import { CurtainProvider, useCurtain } from './components/Curtain.jsx';
import Cursor from './components/Cursor.jsx';
import Home from './pages/Home.jsx';

const Login = lazy(() => import('./pages/Login.jsx'));

function useSmoothScroll() {
  useLayoutEffect(() => {
    if (reducedMotion()) return undefined;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)) });
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
}

function Routes() {
  const { t } = useI18n();
  const path = usePath();
  const { transition } = useCurtain();
  const [page, setPage] = useState(path === ROUTES.login ? 'login' : 'home');

  // Browser back/forward
  useEffect(() => {
    const next = path === ROUTES.login ? 'login' : 'home';
    if (next !== page) transition(() => setPage(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [page]);

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const go = (to) => transition(() => {
    navigate(ROUTES[to]);
    setPage(to);
  });

  return (
    <>
      <a href="#conteudo" className="skip-link">{t.nav.skip}</a>
      {page === 'login' ? (
        <Suspense fallback={null}>
          <Login onBack={() => go('home')} />
        </Suspense>
      ) : (
        <Home onLogin={() => go('login')} />
      )}
    </>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <I18nProvider>
      <CurtainProvider>
        <Routes />
        <Cursor />
      </CurtainProvider>
    </I18nProvider>
  );
}

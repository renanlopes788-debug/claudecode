import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import Lenis from 'lenis';
import { I18nProvider, useI18n } from './lib/i18n.jsx';
import { gsap, ScrollTrigger, setLenis, reducedMotion } from './lib/motion.js';
import { isAppPath, navigate, usePath, STATIC_PREVIEW } from './lib/router.js';
import { CurtainProvider, useCurtain } from './components/Curtain.jsx';
import Cursor from './components/Cursor.jsx';
import Home from './pages/Home.jsx';
import { AuthProvider } from './app/auth.jsx';
import { ToastProvider, useToast } from './app/ui.jsx';

// The application (auth, dashboards, tools) is a separate chunk: the public site stays light.
const AppRoot = lazy(() => import('./app/AppRoot.jsx'));

/** Smooth scroll for the editorial site only (the application scrolls natively). */
function useSmoothScroll(enabled) {
  useLayoutEffect(() => {
    if (!enabled || reducedMotion()) return undefined;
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
  }, [enabled]);
}

function Routes() {
  const { t } = useI18n();
  const path = usePath();
  const { transition } = useCurtain();
  const toast = useToast();
  const isHome = STATIC_PREVIEW || !isAppPath(path);
  useSmoothScroll(isHome);

  useLayoutEffect(() => {
    if (isHome) ScrollTrigger.refresh();
  }, [isHome]);
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const go = (to) => {
    if (STATIC_PREVIEW) {
      toast(t.preview);
      return;
    }
    transition(() => navigate(to));
  };

  return (
    <>
      <a href="#conteudo" className="skip-link">{t.nav.skip}</a>
      {isHome ? (
        <Home onLogin={() => go('/entrar')} onRegister={(company) => go(company ? '/app/registar?tipo=empresa' : '/app/registar')} />
      ) : (
        <Suspense fallback={null}>
          <AppRoot path={path} />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <ToastProvider>
          <CurtainProvider>
            <Routes />
            <Cursor />
          </CurtainProvider>
        </ToastProvider>
      </AuthProvider>
    </I18nProvider>
  );
}

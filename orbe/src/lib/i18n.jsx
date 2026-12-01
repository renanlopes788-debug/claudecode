import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import pt from '../i18n/pt.js';
import en from '../i18n/en.js';
import fr from '../i18n/fr.js';

/** Interface language packs. Adding a language = adding a dictionary here. */
export const LANGS = [
  { code: 'pt', label: 'PT', name: 'Português', html: 'pt-PT', dict: pt },
  { code: 'en', label: 'EN', name: 'English', html: 'en', dict: en },
  { code: 'fr', label: 'FR', name: 'Français', html: 'fr', dict: fr },
];
const DEFAULT = 'pt';
const KEY = 'orbe.lang';

const I18nContext = createContext(null);

function initialLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (LANGS.some((l) => l.code === fromUrl)) return fromUrl;
    const stored = window.localStorage.getItem(KEY);
    if (LANGS.some((l) => l.code === stored)) return stored;
  } catch {
    /* storage unavailable — fall back to default */
  }
  return DEFAULT;
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);
  const current = LANGS.find((l) => l.code === lang) || LANGS[0];

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      window.localStorage.setItem(KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = current.html;
    document.title = current.dict.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', current.dict.meta.description);
  }, [current]);

  const value = useMemo(() => ({ lang, t: current.dict, setLang, langs: LANGS }), [lang, current, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);

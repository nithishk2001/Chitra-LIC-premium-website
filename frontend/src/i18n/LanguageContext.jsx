import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { STRINGS } from './strings.js';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'chitra.lang';

function initialLang() {
  // A shared link can choose the language: /?lang=ta
  const fromUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('lang') : null;
  if (fromUrl === 'en' || fromUrl === 'ta') return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ta') return saved;
  } catch {
    /* storage unavailable */
  }
  return 'en';
}

export function LanguageProvider({ children, initial }) {
  const [lang, setLang] = useState(initial || initialLang);
  // Text edited in the admin area (stored by the backend) replaces the built-in strings.
  const [overrides, setOverrides] = useState({});
  useEffect(() => {
    const ctrl = new AbortController();
    api('/content', { signal: ctrl.signal })
      .then((o) => o && typeof o === 'object' && !Array.isArray(o) && setOverrides(o))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      const entry = overrides[key] || STRINGS[key];
      let text = entry ? entry[lang] || entry.en || STRINGS[key]?.[lang] : key;
      if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, v);
      return text;
    },
    [lang, overrides],
  );

  const value = useMemo(() => ({ lang, setLang, toggle: () => setLang((l) => (l === 'en' ? 'ta' : 'en')), t }), [lang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}

'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import en from './locales/en.json';
import es from './locales/es.json';
import ar from './locales/ar.json';
import zh from './locales/zh.json';
import { DEFAULT_LANG, LANGUAGES, LANG_STORAGE_KEY, LangCode } from './config';

const DICTIONARIES: Record<LangCode, unknown> = { en, es, ar, zh };

type Vars = Record<string, string | number>;

interface LanguageContextValue {
  lang: LangCode;
  dir: 'ltr' | 'rtl';
  setLang: (lang: LangCode) => void;
  t: (key: string, vars?: Vars) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Resolve a dotted key path against a dictionary, returning a string or undefined. */
function lookup(dict: unknown, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((node, part) => {
    if (node && typeof node === 'object') {
      return (node as Record<string, unknown>)[part];
    }
    return undefined;
  }, dict);
  return typeof value === 'string' ? value : undefined;
}

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return Object.entries(vars).reduce(
    (out, [key, val]) => out.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val)),
    template
  );
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(DEFAULT_LANG);

  // Restore the saved language after mount (kept out of render to avoid a
  // server/client hydration mismatch — defaults to English on first paint).
  useEffect(() => {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY) as LangCode | null;
    if (saved && saved in DICTIONARIES) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(saved);
    }
  }, []);

  // Keep the document's language and text direction in sync (RTL for Arabic).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = LANGUAGES[lang].dir;
  }, [lang]);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Persistence is best-effort.
    }
  }, []);

  const t = useCallback(
    (key: string, vars?: Vars) => {
      const template =
        lookup(DICTIONARIES[lang], key) ?? lookup(DICTIONARIES.en, key) ?? key;
      return interpolate(template, vars);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, dir: LANGUAGES[lang].dir, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useT must be used within a LanguageProvider');
  }
  return ctx;
}

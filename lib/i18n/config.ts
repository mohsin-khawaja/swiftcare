export type LangCode = 'en' | 'es' | 'ar' | 'zh';

export const DEFAULT_LANG: LangCode = 'en';

export const LANGUAGES: Record<
  LangCode,
  { label: string; native: string; dir: 'ltr' | 'rtl' }
> = {
  en: { label: 'English', native: 'English', dir: 'ltr' },
  es: { label: 'Spanish', native: 'Español', dir: 'ltr' },
  ar: { label: 'Arabic', native: 'العربية', dir: 'rtl' },
  zh: { label: 'Chinese', native: '中文', dir: 'ltr' },
};

export const LANG_LIST = (Object.keys(LANGUAGES) as LangCode[]).map((code) => ({
  code,
  ...LANGUAGES[code],
}));

export const LANG_STORAGE_KEY = 'swiftcare_lang';

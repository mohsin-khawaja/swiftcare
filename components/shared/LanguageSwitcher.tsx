'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { useT } from '@/lib/i18n/LanguageProvider';
import { LANG_LIST } from '@/lib/i18n/config';

/** Compact language picker for the top status bar. */
export default function LanguageSwitcher() {
  const { lang, setLang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [open]);

  const current = LANG_LIST.find((l) => l.code === lang) ?? LANG_LIST[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20 sm:text-sm"
      >
        <Globe className="h-4 w-4" strokeWidth={2} />
        <span>{current.native}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute end-0 mt-2 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 text-gray-800 shadow-[0_16px_40px_-12px_rgba(16,24,40,0.35)]"
        >
          {LANG_LIST.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === lang}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-sm transition-colors hover:bg-gray-50 ${
                  l.code === lang ? 'font-semibold text-[#0a7ea4]' : 'text-gray-700'
                }`}
              >
                <span className="flex flex-col text-start">
                  <span>{l.native}</span>
                  <span className="text-xs text-[#7a899c]">{l.label}</span>
                </span>
                {l.code === lang && <Check className="h-4 w-4 flex-shrink-0" strokeWidth={2.5} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

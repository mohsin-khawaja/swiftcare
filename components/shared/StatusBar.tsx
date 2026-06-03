'use client';

import { Cross, ShieldCheck } from 'lucide-react';
import { useT } from '@/lib/i18n/LanguageProvider';
import LanguageSwitcher from './LanguageSwitcher';

/**
 * Thin global status bar shown at the very top of every screen.
 * Brand on the left, trust signal + language switcher on the right.
 */
export default function StatusBar() {
  const { t } = useT();

  return (
    <div
      className="no-print sticky top-0 z-50 flex h-[var(--statusbar-h)] items-center justify-between border-b border-white/10 bg-[#0a2a3f]/95 px-4 text-white backdrop-blur sm:px-6"
      role="banner"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-[#0e9f82] to-[#0a7ea4] shadow-sm">
          <Cross className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </span>
        <span className="text-sm font-semibold tracking-tight">SwiftCare OTC</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-1.5 text-white/75 sm:flex">
          <ShieldCheck className="h-4 w-4 text-emerald-300" strokeWidth={2} />
          <span className="text-sm font-medium">{t('statusbar.tagline')}</span>
        </div>
        <LanguageSwitcher />
      </div>
    </div>
  );
}

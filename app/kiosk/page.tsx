'use client';

import { useRouter } from 'next/navigation';
import { HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import { useT } from '@/lib/i18n/LanguageProvider';

export default function KioskWelcomePage() {
  const router = useRouter();
  const { t } = useT();

  const steps = [1, 2, 3, 4].map((n) => ({
    n,
    title: t(`welcome.step${n}Title`),
    body: t(`welcome.step${n}Body`),
  }));

  const handleStart = () => {
    router.push('/kiosk/categories');
  };

  return (
    <div className="kiosk-container app-bg">
      {/* Header */}
      <header className="app-header">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-7">
          <div className="flex items-center gap-4">
            <div className="brand-badge flex h-12 w-12 items-center justify-center rounded-2xl">
              <Stethoscope className="h-7 w-7 text-white" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SwiftCare OTC</h1>
              <p className="text-sm text-white/80">{t('welcome.headerSubtitle')}</p>
            </div>
          </div>
          <div className="brand-badge hidden items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-white sm:flex">
            <ShieldCheck className="h-4 w-4 text-emerald-300" strokeWidth={2} />
            {t('welcome.securePrivate')}
          </div>
        </div>
      </header>

      {/* Main */}
      <div className="flex flex-1 items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-3xl">
          <div className="surface-card p-8 sm:p-10">
            {/* Welcome */}
            <div className="mb-9 text-center">
              <div className="mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0e9f82] to-[#0a7ea4] shadow-lg shadow-[#0e9f82]/30">
                <HeartPulse className="h-9 w-9 text-white" strokeWidth={2} />
              </div>
              <h2 className="kiosk-heading mb-3 text-gray-900">{t('welcome.title')}</h2>
              <p className="kiosk-text mx-auto max-w-xl">{t('welcome.intro')}</p>
            </div>

            {/* Step cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2">
              {steps.map((step) => (
                <div
                  key={step.n}
                  className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-[#f7fafd] p-5"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] text-base font-bold text-white shadow-sm">
                    {step.n}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{step.title}</h3>
                    <p className="mt-0.5 text-sm leading-snug text-[#5b6b80]">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <Disclaimer className="mb-8" />

            {/* Actions */}
            <div className="space-y-3">
              <Button variant="primary" size="large" fullWidth onClick={handleStart}>
                {t('welcome.begin')}
                <span aria-hidden="true">→</span>
              </Button>
              <Button variant="outline" size="medium" fullWidth onClick={() => router.push('/')}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-sm text-[#7a899c]">
        {t('welcome.footer')}
      </footer>
    </div>
  );
}

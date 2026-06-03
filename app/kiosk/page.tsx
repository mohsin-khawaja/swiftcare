'use client';

import { useRouter } from 'next/navigation';
import { HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';

const STEPS = [
  {
    n: 1,
    title: 'Choose a category',
    body: 'Tell us the type of symptom you need help with.',
  },
  {
    n: 2,
    title: 'Answer a few questions',
    body: 'Quick, simple questions about how you feel.',
  },
  {
    n: 3,
    title: 'Get safe recommendations',
    body: 'Personalized OTC options — or a pharmacist referral.',
  },
  {
    n: 4,
    title: 'Print or ask for help',
    body: 'Take a summary with you, or speak to our team.',
  },
];

export default function KioskWelcomePage() {
  const router = useRouter();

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
              <p className="text-sm text-white/80">Self-service pharmacy assistant</p>
            </div>
          </div>
          <div className="brand-badge hidden items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-white sm:flex">
            <ShieldCheck className="h-4 w-4 text-emerald-300" strokeWidth={2} />
            Secure &amp; private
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
              <h2 className="kiosk-heading mb-3 text-gray-900">Welcome</h2>
              <p className="kiosk-text mx-auto max-w-xl">
                Let&apos;s help you find the right over-the-counter product for your symptoms —
                safely and in just a few steps.
              </p>
            </div>

            {/* Step cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2">
              {STEPS.map((step) => (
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
                I Understand — Let&apos;s Begin
                <span aria-hidden="true">→</span>
              </Button>
              <Button variant="outline" size="medium" fullWidth onClick={() => router.push('/')}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-sm text-[#7a899c]">
        Need immediate assistance? Please speak with a pharmacist at the counter.
      </footer>
    </div>
  );
}

'use client';

import Link from 'next/link';
import Button from '@/components/shared/Button';

export default function LandingPage() {
  return (
    <div className="app-bg screen-min flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-3xl">
        <div className="glass-card p-8 sm:p-12 text-center">
          {/* Brand mark */}
          <div className="mb-8">
            <div className="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#0b5cad] via-[#0a7ea4] to-[#109e8a] shadow-lg shadow-[#0a7ea4]/30">
              <svg className="h-11 w-11 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-3-3v6m9-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#cfe0ee] bg-white/70 px-4 py-1.5 text-sm font-medium text-[#0a7ea4]">
              <span className="h-2 w-2 rounded-full bg-[#0e9f82]" />
              Pharmacist-approved guidance
            </div>
            <h1 className="kiosk-heading brand-text mb-3">SwiftCare OTC</h1>
            <p className="kiosk-text mx-auto max-w-xl">
              Your trusted self-service assistant for safe, personalized over-the-counter
              recommendations.
            </p>
          </div>

          {/* Primary CTA */}
          <div className="mb-10">
            <Link href="/kiosk" className="block">
              <Button variant="primary" size="large" fullWidth>
                Start Your Consultation
                <span aria-hidden="true">→</span>
              </Button>
            </Link>
            <p className="mt-3 text-sm text-[#5b6b80]">Takes about 1 minute · Completely private</p>
          </div>

          {/* Trust features */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <Feature
              tint="from-[#e7f1fb] to-[#eff7fe]"
              iconBg="bg-[#0b5cad]"
              title="Symptom-based"
              body="A few simple questions about how you feel"
              icon="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z"
            />
            <Feature
              tint="from-[#e6f6f0] to-[#eefbf6]"
              iconBg="bg-[#0e9f82]"
              title="Safety first"
              body="Built-in pharmacist escalation for red flags"
              icon="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"
            />
            <Feature
              tint="from-[#efeafe] to-[#f5f1ff]"
              iconBg="bg-[#7c5cff]"
              title="Smart matching"
              body="Personalized OTC options with clear guidance"
              icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </div>

          {/* Inline disclaimer */}
          <div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 px-5 py-4 text-left">
            <p className="text-sm leading-relaxed text-amber-900">
              <strong className="font-semibold">Important:</strong> This tool does not diagnose or
              prescribe. Always consult a pharmacist or healthcare provider for medical advice.
            </p>
          </div>

          {/* Admin link */}
          <div className="mt-7 border-t border-gray-200/70 pt-6">
            <Link
              href="/admin"
              className="text-sm font-medium text-[#5b6b80] transition-colors hover:text-[#0a7ea4]"
            >
              Pharmacy staff · Admin Dashboard →
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#7a899c]">
          SwiftCare OTC · Modern Pharmacy Kiosk System
        </p>
      </div>
    </div>
  );
}

function Feature({
  tint,
  iconBg,
  title,
  body,
  icon,
}: {
  tint: string;
  iconBg: string;
  title: string;
  body: string;
  icon: string;
}) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${tint} p-5 text-left`}>
      <div className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} shadow-sm`}>
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d={icon} />
        </svg>
      </div>
      <h3 className="mb-1 font-semibold text-gray-800">{title}</h3>
      <p className="text-sm leading-snug text-[#5b6b80]">{body}</p>
    </div>
  );
}

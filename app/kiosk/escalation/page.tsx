'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Stethoscope } from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import { Recommendation } from '@/lib/types/recommendation';
import { clearRecommendation, loadRecommendation } from '@/lib/session';

export default function EscalationPage() {
  const router = useRouter();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);

  useEffect(() => {
    // May be null (opened directly) or a "safe" result (patient chose to talk
    // to a pharmacist anyway). Either way we show the pharmacist message.
    setRecommendation(loadRecommendation()?.recommendation ?? null);
  }, []);

  const handleStartOver = () => {
    clearRecommendation();
    router.push('/kiosk');
  };

  const isRedFlag = recommendation?.status === 'escalate';
  const reason =
    recommendation?.escalationReason ??
    'A pharmacist can give you personalized advice for your symptoms.';
  const redFlags = recommendation?.redFlags ?? [];

  return (
    <div className="kiosk-container app-bg">
      {/* Header */}
      <header className="app-header">
        <div className="mx-auto max-w-3xl px-6 py-7 text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Let&apos;s connect you with a pharmacist</h1>
          <p className="mt-1 text-white/85">A member of our pharmacy team is ready to help.</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-2xl">
          <div className="surface-card p-8 sm:p-10">
            {/* Icon */}
            <div className="mb-7 text-center">
              <div className="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] shadow-lg shadow-[#0a7ea4]/30">
                <Stethoscope className="h-10 w-10 text-white" strokeWidth={1.9} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Let&apos;s get you the right help
              </h2>
              <p className="mx-auto mt-2 max-w-md text-lg leading-relaxed text-[#5b6b80]">{reason}</p>
            </div>

            {/* Generic, non-diagnostic reasons */}
            {isRedFlag && redFlags.length > 0 && (
              <div className="mb-6 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Why we&apos;re recommending a pharmacist
                </p>
                <ul className="space-y-1.5">
                  {redFlags.map((flag, i) => (
                    <li key={i} className="flex gap-2.5 text-[15px] text-amber-900">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* What to do next */}
            <div className="mb-7 flex items-center gap-3 rounded-2xl border border-[#cfe0ee] bg-[#eef6fc] p-5">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#0a7ea4] text-white">
                <MapPin className="h-5 w-5" strokeWidth={1.9} />
              </div>
              <p className="text-[15px] leading-relaxed text-gray-800">
                Please approach the <span className="font-semibold">pharmacy counter</span> — a
                pharmacist will be happy to assist you.
              </p>
            </div>

            <Disclaimer className="mb-8" />

            <Button variant="primary" size="large" fullWidth onClick={handleStartOver}>
              Start Over
            </Button>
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

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
    <div className="kiosk-container bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <div className="bg-[#0066cc] text-white py-6 px-4 shadow-lg">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-1">Please See Our Pharmacist</h1>
          <p className="text-lg opacity-90">A member of our pharmacy team is ready to help.</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full">
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8">
            {/* Icon */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                <svg
                  className="w-12 h-12 text-[#0066cc]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Let&apos;s get you the right help
              </h2>
              <p className="text-lg text-gray-600">{reason}</p>
            </div>

            {/* Generic, non-diagnostic reasons */}
            {isRedFlag && redFlags.length > 0 && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-5 mb-6">
                <p className="text-sm font-semibold uppercase tracking-wide text-amber-800 mb-2">
                  Why we&apos;re recommending a pharmacist
                </p>
                <ul className="list-disc list-inside text-base text-amber-900 space-y-1">
                  {redFlags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* What to do next */}
            <div className="rounded-lg bg-blue-50 p-5 mb-6 text-center">
              <p className="text-lg text-gray-800">
                Please approach the <span className="font-semibold">pharmacy counter</span>, and a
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
      <div className="bg-gray-100 py-4 px-4 text-center text-sm text-gray-600">
        <p>Need immediate assistance? Please speak with a pharmacist at the counter.</p>
      </div>
    </div>
  );
}

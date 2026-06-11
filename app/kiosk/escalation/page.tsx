'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardList, Loader2, MapPin, Sparkles, Stethoscope } from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import { Recommendation } from '@/lib/types/recommendation';
import { clearRecommendation, loadRecommendation } from '@/lib/session';
import { useT } from '@/lib/i18n/LanguageProvider';
import type { PharmacistSummaryResult } from '@/lib/ai/agent';

export default function EscalationPage() {
  const router = useRouter();
  const { t } = useT();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [category, setCategory] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [handoff, setHandoff] = useState<PharmacistSummaryResult | null>(null);
  const [handoffLoading, setHandoffLoading] = useState(false);

  useEffect(() => {
    // May be null (opened directly) or a "safe" result (patient chose to talk
    // to a pharmacist anyway). Either way we show the pharmacist message.
    const stored = loadRecommendation();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecommendation(stored?.recommendation ?? null);
    setCategory(stored?.category ?? '');
    setSymptoms(stored?.symptoms ?? []);
  }, []);

  // Ask the AI agent for a pharmacist handoff summary of this session. Never
  // affects the patient outcome — it only restates the engine's decision for
  // staff, and falls back to a deterministic note when AI is unavailable.
  useEffect(() => {
    if (!recommendation || !category) return;

    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHandoffLoading(true);
    fetch('/api/pharmacist-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category,
        outcome: recommendation.status,
        symptoms,
        escalationReason: recommendation.escalationReason,
        redFlags: recommendation.redFlags ?? [],
        productNames: (recommendation.products ?? []).map((p) => p.name),
        warnings: (recommendation.products ?? []).flatMap((p) => p.warnings ?? []),
      }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<PharmacistSummaryResult>) : null))
      .then((data) => setHandoff(data))
      .catch(() => {
        /* network error — leave the handoff card hidden */
      })
      .finally(() => setHandoffLoading(false));

    return () => controller.abort();
  }, [recommendation, category, symptoms]);

  const handleStartOver = () => {
    clearRecommendation();
    router.push('/kiosk');
  };

  const isRedFlag = recommendation?.status === 'escalate';
  const reason = recommendation?.escalationReason ?? t('escalation.defaultReason');
  const redFlags = recommendation?.redFlags ?? [];

  return (
    <div className="kiosk-container app-bg">
      {/* Header */}
      <header className="app-header">
        <div className="mx-auto max-w-3xl px-6 py-7 text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('escalation.headerTitle')}</h1>
          <p className="mt-1 text-white/85">{t('escalation.headerSubtitle')}</p>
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
                {t('escalation.title')}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-lg leading-relaxed text-[#5b6b80]">{reason}</p>
            </div>

            {/* Generic, non-diagnostic reasons */}
            {isRedFlag && redFlags.length > 0 && (
              <div className="mb-6 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
                  {t('escalation.whyTitle')}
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
              <p className="text-[15px] leading-relaxed text-gray-800">{t('escalation.counter')}</p>
            </div>

            {/* Pharmacist handoff — AI-summarized session note for staff review.
                Restates the engine's decision; never diagnoses or prescribes. */}
            {(handoffLoading || handoff) && (
              <div className="mb-7 overflow-hidden rounded-2xl border border-[#cfe0ee] bg-gradient-to-br from-[#f3f6ff] to-[#eef7f6]">
                <div className="flex items-center justify-between gap-3 border-b border-[#e4ebfb] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#0a7ea4] text-white shadow-sm">
                      <ClipboardList className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <span className="text-sm font-semibold text-gray-900">For the pharmacist</span>
                  </div>
                  {handoff?.source === 'ai' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-medium text-[#5b46cc]">
                      <Sparkles className="h-3 w-3" strokeWidth={2} />
                      AI summary
                    </span>
                  )}
                </div>
                <div className="px-5 py-4">
                  {handoffLoading && !handoff ? (
                    <div className="flex items-center gap-2 text-[15px] text-[#5b6b80]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#7c5cff]" strokeWidth={2} />
                      Preparing session summary…
                    </div>
                  ) : (
                    <>
                      <p className="text-[15px] leading-relaxed text-gray-800">{handoff?.summary}</p>

                      {handoff && handoff.safetyNotes.length > 0 && (
                        <ul className="mt-3 space-y-1.5 border-t border-[#e4ebfb] pt-3">
                          {handoff.safetyNotes.map((note, i) => (
                            <li key={i} className="flex gap-2 text-sm leading-relaxed text-[#5b6b80]">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-[#7c5cff]"
                              />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {handoff && handoff.suggestedQuestions.length > 0 && (
                        <div className="mt-3 border-t border-[#e4ebfb] pt-3">
                          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#5b46cc]">
                            Suggested review points
                          </p>
                          <ul className="space-y-1.5">
                            {handoff.suggestedQuestions.map((q, i) => (
                              <li key={i} className="flex gap-2 text-sm leading-relaxed text-gray-700">
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-[#0a7ea4]"
                                />
                                <span>{q}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {handoff?.disclaimer && (
                        <p className="mt-3 border-t border-[#e4ebfb] pt-3 text-xs leading-relaxed text-[#7a899c]">
                          {handoff.disclaimer}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            <Disclaimer className="mb-8" />

            <Button variant="primary" size="large" fullWidth onClick={handleStartOver}>
              {t('common.startOver')}
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-sm text-[#7a899c]">
        {t('escalation.footer')}
      </footer>
    </div>
  );
}

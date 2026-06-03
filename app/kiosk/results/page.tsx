'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BadgeCheck,
  BookOpenText,
  CheckCircle2,
  Info,
  Loader2,
  MapPin,
  PackageSearch,
  PackageX,
  Pill,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import EmptyState from '@/components/shared/EmptyState';
import { Recommendation } from '@/lib/types/recommendation';
import { clearRecommendation, loadRecommendation } from '@/lib/session';
import { useT } from '@/lib/i18n/LanguageProvider';
import { ExplanationContext, ExplanationResult } from '@/lib/ai/explanation';

type ViewState = 'loading' | 'ready' | 'empty';

export default function ResultsPage() {
  const router = useRouter();
  const { t, lang } = useT();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [category, setCategory] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [view, setView] = useState<ViewState>('loading');
  const [aiExplanation, setAiExplanation] = useState<ExplanationResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const stored = loadRecommendation();
    // No data (e.g. page opened directly) — show a clean restart state.
    if (!stored) {
      setView('empty');
      return;
    }
    // A red-flag result belongs on the escalation page, not here.
    if (stored.recommendation.status === 'escalate') {
      router.replace('/kiosk/escalation');
      return;
    }
    setRecommendation(stored.recommendation);
    setCategory(stored.category);
    setSymptoms(stored.symptoms);
    setView('ready');
  }, [router]);

  // Fetch the AI explanation for the already-chosen recommendation. This never
  // affects which products are shown — it only adds a plain-language summary.
  useEffect(() => {
    if (view !== 'ready' || !recommendation || recommendation.status !== 'safe') return;

    const controller = new AbortController();
    setAiLoading(true);
    const context: ExplanationContext = {
      category,
      outcome: 'safe',
      symptoms,
      products: (recommendation.products ?? []).map((p) => ({
        name: p.name,
        brand: p.brand,
        activeIngredients: p.activeIngredients,
        uses: p.uses,
      })),
      lang,
    };

    fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(context),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<ExplanationResult>) : null))
      .then((data) => setAiExplanation(data))
      .catch(() => {
        /* network error — leave the card hidden; products still shown */
      })
      .finally(() => setAiLoading(false));

    return () => controller.abort();
  }, [view, recommendation, category, symptoms, lang]);

  const handleStartOver = () => {
    clearRecommendation();
    router.push('/kiosk');
  };

  const handlePrint = () => {
    window.print();
  };

  if (view === 'empty') {
    return (
      <EmptyState
        icon={PackageSearch}
        title={t('empty.title')}
        message={t('empty.message')}
        actionLabel={t('empty.action')}
        onAction={() => router.push('/kiosk')}
      />
    );
  }

  if (view === 'loading' || !recommendation) {
    return (
      <div className="app-bg screen-min flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-[#d6e6f3] border-t-[#0a7ea4]"></div>
          <p className="text-lg font-medium text-[#5b6b80]">{t('results.preparing')}</p>
        </div>
      </div>
    );
  }

  const products = recommendation.products ?? [];

  return (
    <div className="kiosk-container app-bg">
      {/* Header */}
      <header className="app-header no-print">
        <div className="mx-auto max-w-4xl px-6 py-8 text-center">
          <div className="brand-badge mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
            <CheckCircle2 className="h-8 w-8 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{t('results.title')}</h1>
          <p className="mt-1 text-white/85">{t('results.subtitle')}</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-5 pb-28 sm:p-8 sm:pb-28">
        <div className="mx-auto max-w-4xl">
          {/* Print-only heading */}
          <div className="mb-6 hidden print:block">
            <h1 className="text-2xl font-bold">SwiftCare OTC — Recommended Products</h1>
            <p className="text-sm text-gray-600">Generated {new Date().toLocaleString()}</p>
          </div>

          {/* Summary strip — checkout style */}
          <div className="surface-card mb-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] text-white shadow-sm">
                <Pill className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <p className="text-lg font-bold tracking-tight text-gray-900">
                  {t(products.length === 1 ? 'results.matchedOne' : 'results.matched', {
                    count: products.length,
                  })}
                </p>
                <p className="text-sm text-[#5b6b80]">{t('results.basedOn')}</p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-sm font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" strokeWidth={2} />
              {t('results.reviewed')}
            </span>
          </div>

          {/* AI Pharmacist Assistant — explains the recommendation (never chooses it) */}
          {(aiLoading || aiExplanation) && (
            <div className="mb-6 overflow-hidden rounded-2xl border border-[#dfe7ff] bg-gradient-to-br from-[#f3f6ff] to-[#eef7f6]">
              <div className="flex items-center justify-between gap-3 border-b border-[#e4ebfb] px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#0a7ea4] text-white shadow-sm">
                    <Sparkles className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{t('results.aiTitle')}</span>
                </div>
                {aiExplanation && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-medium text-[#5b46cc]">
                    {t('results.aiBadge')}
                  </span>
                )}
              </div>
              <div className="px-5 py-4">
                {aiLoading && !aiExplanation ? (
                  <div className="flex items-center gap-2 text-[15px] text-[#5b6b80]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#7c5cff]" strokeWidth={2} />
                    {t('results.aiGenerating')}
                  </div>
                ) : (
                  <>
                    <p className="text-[15px] leading-relaxed text-gray-800">
                      {aiExplanation?.explanation}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#7a899c]">
                      {t('results.aiDisclaimer')}
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Out-of-stock alternatives notice — inventory-aware */}
          {recommendation.unavailableMatches && recommendation.unavailableMatches.length > 0 && (
            <div className="mb-6 flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <PackageX className="h-5 w-5" strokeWidth={1.9} />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-900">{t('results.oosTitle')}</p>
                <p className="mt-0.5 text-[15px] leading-relaxed text-amber-800/90">
                  {t('results.oosBody', {
                    names: recommendation.unavailableMatches
                      .map((p) => `${p.name} (${p.brand})`)
                      .join(', '),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Product cards — numbered line items */}
          <div className="mb-8 space-y-6">
            {products.map((product, index) => (
              <article key={product.id} className="surface-card overflow-hidden p-0">
                {/* Card header */}
                <div className="flex flex-col gap-4 border-b border-gray-100 bg-gradient-to-br from-white to-[#f7fafd] p-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-[#eaf3fc] text-base font-bold text-[#0b5cad]">
                      {index + 1}
                    </span>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#0a7ea4]">
                        {product.brand}
                      </span>
                      <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                        {product.name}
                      </h2>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-15 sm:pl-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf3fc] px-3.5 py-1.5 text-sm font-semibold text-[#0b5cad]">
                      <MapPin className="h-4 w-4" strokeWidth={2} />
                      {product.aisle}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-gradient-to-br from-[#0e9f82] to-[#0a7ea4] px-3.5 py-1.5 text-sm font-bold text-white shadow-sm">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Card body */}
                <div className="space-y-5 p-6">
                  {/* Active ingredients */}
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <Pill className="h-3.5 w-3.5" strokeWidth={2.25} />
                      {t(
                        product.activeIngredients.length > 1
                          ? 'results.activeIngredients'
                          : 'results.activeIngredient'
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.activeIngredients.map((ing, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center rounded-lg border border-gray-200 bg-[#f9fbfd] px-3 py-1.5 text-sm font-medium text-gray-700"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Usage box */}
                  <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <BookOpenText className="h-5 w-5" strokeWidth={1.9} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                        {t('results.howToUse')}
                      </p>
                      <p className="mt-0.5 text-[15px] leading-relaxed text-gray-700">
                        {product.usageNote}
                      </p>
                    </div>
                  </div>

                  {/* Warnings box */}
                  {product.warnings.length > 0 && (
                    <div className="flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <AlertTriangle className="h-5 w-5" strokeWidth={1.9} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                          {t('results.warnings')}
                        </p>
                        <ul className="mt-1 space-y-1 text-[15px] leading-relaxed text-amber-900">
                          {product.warnings.map((warning, i) => (
                            <li key={i} className="flex gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-amber-500"
                              />
                              <span>{warning}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* General safety notes */}
          {recommendation.safetyNotes && recommendation.safetyNotes.length > 0 && (
            <div className="surface-card mb-6 p-6">
              <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
                <Info className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />
                {t('results.beforeUse')}
              </h3>
              <ul className="space-y-2">
                {recommendation.safetyNotes.map((note, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-gray-700">
                    <BadgeCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#0e9f82]" strokeWidth={2} />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Disclaimer (also prints) */}
          <Disclaimer />
        </div>
      </div>

      {/* Sticky checkout-style action bar */}
      <div className="action-bar no-print sticky bottom-0 z-40 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center">
          <Button variant="secondary" size="large" onClick={handlePrint} className="sm:flex-1">
            <Printer className="h-5 w-5" strokeWidth={2} />
            {t('results.print')}
          </Button>
          <Button
            variant="outline"
            size="large"
            onClick={() => router.push('/kiosk/escalation')}
            className="sm:flex-1"
          >
            <Stethoscope className="h-5 w-5" strokeWidth={2} />
            {t('results.askPharmacist')}
          </Button>
          <Button variant="primary" size="large" onClick={handleStartOver} className="sm:flex-1">
            <RotateCcw className="h-5 w-5" strokeWidth={2} />
            {t('common.startOver')}
          </Button>
        </div>
      </div>
    </div>
  );
}

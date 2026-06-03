'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BadgeCheck,
  BookOpenText,
  CheckCircle2,
  Info,
  MapPin,
  PackageSearch,
  Pill,
  Printer,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import EmptyState from '@/components/shared/EmptyState';
import { Recommendation } from '@/lib/types/recommendation';
import { clearRecommendation, loadRecommendation } from '@/lib/session';

type ViewState = 'loading' | 'ready' | 'empty';

export default function ResultsPage() {
  const router = useRouter();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [view, setView] = useState<ViewState>('loading');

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
    setView('ready');
  }, [router]);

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
        title="No active session"
        message="We don't have any recommendations to show yet. Start a quick consultation to get personalized over-the-counter options."
        actionLabel="Start a Consultation"
        onAction={() => router.push('/kiosk')}
      />
    );
  }

  if (view === 'loading' || !recommendation) {
    return (
      <div className="app-bg screen-min flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-[#d6e6f3] border-t-[#0a7ea4]"></div>
          <p className="text-lg font-medium text-[#5b6b80]">Preparing your recommendations…</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Your Recommendations</h1>
          <p className="mt-1 text-white/85">
            Personalized over-the-counter options, ready when you are.
          </p>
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
                  {products.length} {products.length === 1 ? 'product' : 'products'} matched
                </p>
                <p className="text-sm text-[#5b6b80]">Based on the answers you provided</p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-sm font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" strokeWidth={2} />
              Reviewed for safety
            </span>
          </div>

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
                      Active Ingredient{product.activeIngredients.length > 1 ? 's' : ''}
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
                        How to use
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
                          Warnings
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
                Before you use these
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
            Print Summary
          </Button>
          <Button
            variant="outline"
            size="large"
            onClick={() => router.push('/kiosk/escalation')}
            className="sm:flex-1"
          >
            <Stethoscope className="h-5 w-5" strokeWidth={2} />
            Ask a Pharmacist
          </Button>
          <Button variant="primary" size="large" onClick={handleStartOver} className="sm:flex-1">
            <RotateCcw className="h-5 w-5" strokeWidth={2} />
            Start Over
          </Button>
        </div>
      </div>
    </div>
  );
}

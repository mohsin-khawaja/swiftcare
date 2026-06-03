'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import { Recommendation } from '@/lib/types/recommendation';
import { clearRecommendation, loadRecommendation } from '@/lib/session';

export default function ResultsPage() {
  const router = useRouter();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = loadRecommendation();
    // No data (e.g. page opened directly) — send back to the start.
    if (!stored) {
      router.replace('/kiosk');
      return;
    }
    // A red-flag result belongs on the escalation page, not here.
    if (stored.recommendation.status === 'escalate') {
      router.replace('/kiosk/escalation');
      return;
    }
    setRecommendation(stored.recommendation);
    setIsLoading(false);
  }, [router]);

  const handleStartOver = () => {
    clearRecommendation();
    router.push('/kiosk');
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading || !recommendation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#0066cc] mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Preparing your recommendations...</p>
        </div>
      </div>
    );
  }

  const products = recommendation.products ?? [];

  return (
    <div className="kiosk-container bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <div className="bg-[#00a676] text-white py-6 px-4 shadow-lg no-print">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-1">Suggested Products</h1>
          <p className="text-lg opacity-90">
            Based on your answers, here are some over-the-counter options to consider.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Print-only heading */}
          <div className="hidden print:block mb-6">
            <h1 className="text-2xl font-bold">SwiftCare OTC — Recommended Products</h1>
            <p className="text-sm text-gray-600">Generated {new Date().toLocaleString()}</p>
          </div>

          {/* Product cards */}
          <div className="space-y-5 mb-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">{product.name}</h2>
                    <p className="text-base text-gray-500">{product.brand}</p>
                  </div>
                  <span className="text-xl font-semibold text-[#00a676] whitespace-nowrap">
                    ${product.price.toFixed(2)}
                  </span>
                </div>

                {/* Active ingredient(s) */}
                <div className="mb-3">
                  <span className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Active Ingredient{product.activeIngredients.length > 1 ? 's' : ''}
                  </span>
                  <p className="text-lg text-gray-800">
                    {product.activeIngredients.join(', ')}
                  </p>
                </div>

                {/* Aisle / location */}
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Find it at
                  </span>
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-base font-medium text-[#0066cc]">
                    📍 {product.aisle}
                  </span>
                </div>

                {/* Usage note */}
                <div className="mb-4 rounded-lg bg-green-50 border border-green-100 p-4">
                  <span className="text-sm font-semibold uppercase tracking-wide text-[#00805a]">
                    How to use
                  </span>
                  <p className="text-lg text-gray-800">{product.usageNote}</p>
                </div>

                {/* Warnings */}
                {product.warnings.length > 0 && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
                    <span className="text-sm font-semibold uppercase tracking-wide text-amber-800">
                      ⚠️ Warnings
                    </span>
                    <ul className="mt-1 list-disc list-inside text-base text-amber-900 space-y-1">
                      {product.warnings.map((warning, i) => (
                        <li key={i}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* General safety notes */}
          {recommendation.safetyNotes && recommendation.safetyNotes.length > 0 && (
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Before you use these</h3>
              <ul className="list-disc list-inside text-base text-gray-700 space-y-2">
                {recommendation.safetyNotes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Disclaimer (also prints) */}
          <Disclaimer className="mb-8" />

          {/* Actions */}
          <div className="space-y-4 no-print">
            <Button variant="secondary" size="large" fullWidth onClick={handlePrint}>
              🖨️ Print My Summary
            </Button>
            <div className="flex gap-4">
              <Button
                variant="outline"
                size="large"
                onClick={() => router.push('/kiosk/escalation')}
                className="flex-1"
              >
                Speak to a Pharmacist
              </Button>
              <Button
                variant="primary"
                size="large"
                onClick={handleStartOver}
                className="flex-1"
              >
                Start Over
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 py-4 px-4 text-center text-sm text-gray-600 no-print">
        <p>SwiftCare OTC Kiosk — Step 3 of 3: Your Recommendations</p>
      </div>
    </div>
  );
}

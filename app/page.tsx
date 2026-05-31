'use client';

import Link from 'next/link';
import Button from '@/components/shared/Button';
import Card from '@/components/shared/Card';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <Card padding="large" className="text-center">
          {/* Logo/Header */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-[#0066cc] rounded-full mb-4">
              <svg
                className="w-14 h-14 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h1 className="kiosk-heading text-[#0066cc] mb-3">
              SwiftCare OTC
            </h1>
            <p className="kiosk-text text-gray-600 max-w-2xl mx-auto">
              Your trusted pharmacy assistant for safe over-the-counter product recommendations
            </p>
          </div>

          {/* Main CTA */}
          <div className="space-y-4 mb-8">
            <Link href="/kiosk">
              <Button variant="primary" size="large" fullWidth>
                🏥 Start Kiosk
              </Button>
            </Link>

            <p className="text-sm text-gray-500">
              Touch the button above to begin your consultation
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-3xl mb-2">🔍</div>
              <h3 className="font-semibold text-gray-800 mb-1">Symptom-Based</h3>
              <p className="text-sm text-gray-600">
                Answer simple questions about your symptoms
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-3xl mb-2">✅</div>
              <h3 className="font-semibold text-gray-800 mb-1">Safety First</h3>
              <p className="text-sm text-gray-600">
                Pharmacist-approved safety rules and guidelines
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-3xl mb-2">💊</div>
              <h3 className="font-semibold text-gray-800 mb-1">Smart Matching</h3>
              <p className="text-sm text-gray-600">
                Get personalized OTC product recommendations
              </p>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-900">
              ⚠️ <strong>Important:</strong> This tool does not diagnose or prescribe. Always
              consult a pharmacist or healthcare provider for medical advice.
            </p>
          </div>

          {/* Admin Link */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <Link
              href="/admin"
              className="text-sm text-gray-500 hover:text-[#0066cc] transition-colors"
            >
              Admin Dashboard →
            </Link>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          <p>SwiftCare OTC &copy; 2024 - Pharmacy Kiosk System</p>
        </div>
      </div>
    </div>
  );
}

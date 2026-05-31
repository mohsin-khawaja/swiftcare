'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/shared/Button';
import Card from '@/components/shared/Card';
import Disclaimer from '@/components/shared/Disclaimer';

export default function KioskWelcomePage() {
  const router = useRouter();

  const handleStart = () => {
    router.push('/kiosk/categories');
  };

  return (
    <div className="kiosk-container bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <div className="bg-[#0066cc] text-white py-6 px-4 shadow-lg">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-2">SwiftCare OTC Kiosk</h1>
          <p className="text-xl opacity-90">Pharmacy Product Recommendation Assistant</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full">
          <Card padding="large">
            {/* Welcome Message */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-[#00a676] rounded-full mb-4">
                <svg
                  className="w-12 h-12 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                  />
                </svg>
              </div>
              <h2 className="kiosk-heading text-gray-800 mb-4">Welcome!</h2>
              <p className="kiosk-text text-gray-600 max-w-2xl mx-auto">
                This kiosk will help you find the right over-the-counter products for your symptoms.
              </p>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">How it works:</h3>
              <div className="space-y-3 text-lg text-gray-700">
                <div className="flex items-start">
                  <span className="inline-flex items-center justify-center w-8 h-8 bg-[#0066cc] text-white rounded-full mr-3 flex-shrink-0 font-bold">
                    1
                  </span>
                  <p>Select your symptom category</p>
                </div>
                <div className="flex items-start">
                  <span className="inline-flex items-center justify-center w-8 h-8 bg-[#0066cc] text-white rounded-full mr-3 flex-shrink-0 font-bold">
                    2
                  </span>
                  <p>Answer a few simple questions about your symptoms</p>
                </div>
                <div className="flex items-start">
                  <span className="inline-flex items-center justify-center w-8 h-8 bg-[#0066cc] text-white rounded-full mr-3 flex-shrink-0 font-bold">
                    3
                  </span>
                  <p>Receive personalized product recommendations</p>
                </div>
                <div className="flex items-start">
                  <span className="inline-flex items-center justify-center w-8 h-8 bg-[#0066cc] text-white rounded-full mr-3 flex-shrink-0 font-bold">
                    4
                  </span>
                  <p>Print your results or speak with a pharmacist</p>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <Disclaimer className="mb-8" />

            {/* Action Buttons */}
            <div className="space-y-4">
              <Button variant="primary" size="large" fullWidth onClick={handleStart}>
                I Understand - Let's Begin
              </Button>

              <Button
                variant="outline"
                size="medium"
                fullWidth
                onClick={() => router.push('/')}
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 py-4 px-4 text-center text-sm text-gray-600">
        <p>Need immediate assistance? Please speak with a pharmacist at the counter.</p>
      </div>
    </div>
  );
}

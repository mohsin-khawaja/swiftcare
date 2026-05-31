'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/shared/Button';
import Card from '@/components/shared/Card';

export default function AdminDashboard() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
              <p className="text-lg text-gray-600">Manage products and inventory</p>
            </div>
            <Button variant="outline" size="small" onClick={() => router.push('/')}>
              ← Back to Home
            </Button>
          </div>
        </div>

        {/* Coming Soon Message */}
        <Card padding="large" className="text-center">
          <div className="py-12">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-200 rounded-full mb-6">
              <svg
                className="w-14 h-14 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Coming in Phase 6</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The admin dashboard for managing products and inventory will be implemented in the
              next phase of development.
            </p>
          </div>
        </Card>

        {/* Planned Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <Card padding="medium">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">📊 Dashboard</h3>
            <p className="text-gray-600">View kiosk usage stats and metrics</p>
          </Card>
          <Card padding="medium">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">💊 Products</h3>
            <p className="text-gray-600">Manage OTC product catalog</p>
          </Card>
          <Card padding="medium">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">📦 Inventory</h3>
            <p className="text-gray-600">Track and update stock levels</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

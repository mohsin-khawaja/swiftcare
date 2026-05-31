'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import CategoryCard from '@/components/kiosk/CategoryCard';

export default function CategoriesPage() {
  const router = useRouter();

  const categories = [
    {
      id: 'headache',
      title: 'Headache',
      description: 'Pain relief for headaches and migraines',
      color: 'blue' as const,
      icon: (
        <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      ),
    },
    {
      id: 'cough-cold',
      title: 'Cough / Cold',
      description: 'Relief for cough, congestion, and cold symptoms',
      color: 'green' as const,
      icon: (
        <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      ),
    },
    {
      id: 'allergies',
      title: 'Allergies',
      description: 'Relief for seasonal and environmental allergies',
      color: 'purple' as const,
      icon: (
        <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
    },
  ];

  const handleCategorySelect = (categoryId: string) => {
    // For now, we'll just log it. Later this will navigate to questionnaire
    console.log('Selected category:', categoryId);
    // TODO: Navigate to questionnaire page
    // router.push(`/kiosk/questionnaire/${categoryId}`);
    alert(`Category "${categoryId}" selected. Questionnaire coming in Phase 2!`);
  };

  return (
    <div className="kiosk-container bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <div className="bg-[#0066cc] text-white py-6 px-4 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-1">Select Your Symptom Category</h1>
              <p className="text-lg opacity-90">Choose the option that best describes your needs</p>
            </div>
            <Button
              variant="outline"
              size="small"
              onClick={() => router.push('/kiosk')}
              className="!bg-white !text-[#0066cc] hover:!bg-gray-100"
            >
              ← Back
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Category Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                title={category.title}
                description={category.description}
                icon={category.icon}
                color={category.color}
                onClick={() => handleCategorySelect(category.id)}
              />
            ))}
          </div>

          {/* Disclaimer */}
          <Disclaimer variant="compact" className="mb-4" />

          {/* Help Section */}
          <div className="bg-white rounded-lg p-6 shadow-md text-center">
            <p className="text-lg text-gray-700 mb-3">
              Not sure which category to choose, or need assistance?
            </p>
            <Button variant="secondary" size="medium" onClick={() => alert('Pharmacist called!')}>
              🗣️ Speak with a Pharmacist
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 py-4 px-4 text-center text-sm text-gray-600">
        <p>SwiftCare OTC Kiosk - Step 1 of 3: Category Selection</p>
      </div>
    </div>
  );
}

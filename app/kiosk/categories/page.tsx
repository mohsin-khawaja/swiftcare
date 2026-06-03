'use client';

import { useRouter } from 'next/navigation';
import { Brain, Flower2, Wind } from 'lucide-react';
import Button from '@/components/shared/Button';
import Disclaimer from '@/components/shared/Disclaimer';
import CategoryCard from '@/components/kiosk/CategoryCard';
import { useT } from '@/lib/i18n/LanguageProvider';

export default function CategoriesPage() {
  const router = useRouter();
  const { t } = useT();

  const categories = [
    {
      id: 'headache',
      title: t('categories.headacheTitle'),
      description: t('categories.headacheDesc'),
      color: 'blue' as const,
      icon: <Brain className="h-11 w-11 text-white" strokeWidth={1.75} />,
    },
    {
      id: 'cough-cold',
      title: t('categories.coughTitle'),
      description: t('categories.coughDesc'),
      color: 'green' as const,
      icon: <Wind className="h-11 w-11 text-white" strokeWidth={1.75} />,
    },
    {
      id: 'allergies',
      title: t('categories.allergiesTitle'),
      description: t('categories.allergiesDesc'),
      color: 'purple' as const,
      icon: <Flower2 className="h-11 w-11 text-white" strokeWidth={1.75} />,
    },
  ];

  const handleCategorySelect = (categoryId: string) => {
    router.push(`/kiosk/questionnaire/${categoryId}`);
  };

  return (
    <div className="kiosk-container app-bg">
      {/* Header */}
      <header className="app-header">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-7">
          <div>
            <p className="mb-1 text-sm font-medium uppercase tracking-wider text-white/70">
              {t('categories.step')}
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('categories.title')}
            </h1>
            <p className="mt-1 text-white/80">{t('categories.subtitle')}</p>
          </div>
          <Button
            variant="outline"
            size="small"
            onClick={() => router.push('/kiosk')}
            className="!border-white/40 !bg-white/15 !text-white hover:!bg-white/25"
          >
            ← {t('common.back')}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8">
        <div className="mx-auto max-w-6xl">
          {/* Category Cards */}
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                title={category.title}
                description={category.description}
                icon={category.icon}
                color={category.color}
                selectLabel={t('categories.select')}
                onClick={() => handleCategorySelect(category.id)}
              />
            ))}
          </div>

          {/* Help Section */}
          <div className="surface-card flex flex-col items-center gap-4 p-7 text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{t('categories.helpTitle')}</h3>
              <p className="text-[#5b6b80]">{t('categories.helpBody')}</p>
            </div>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => alert('Pharmacist called!')}
              className="flex-shrink-0"
            >
              {t('common.speakToPharmacist')}
            </Button>
          </div>

          <Disclaimer variant="compact" className="mt-6" />
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-sm text-[#7a899c]">
        {t('categories.footer')}
      </footer>
    </div>
  );
}

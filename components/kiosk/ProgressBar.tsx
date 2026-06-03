'use client';

import { useT } from '@/lib/i18n/LanguageProvider';

interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
}

export default function ProgressBar({ current, total, className = '' }: ProgressBarProps) {
  const { t } = useT();
  const percentage = (current / total) * 100;

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold uppercase tracking-wide text-white/80">
          {t('questionnaire.progress', { current, total })}
        </span>
        <span className="text-sm font-bold text-white">{Math.round(percentage)}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/25">
        <div
          className="h-2.5 rounded-full bg-gradient-to-r from-emerald-300 to-white transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

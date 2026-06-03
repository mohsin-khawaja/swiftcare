import React from 'react';

interface DisclaimerProps {
  className?: string;
  variant?: 'default' | 'compact';
}

const ShieldIcon = ({ className = '' }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"
    />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.5 12l1.8 1.8L15 10" />
  </svg>
);

export default function Disclaimer({ className = '', variant = 'default' }: DisclaimerProps) {
  if (variant === 'compact') {
    return (
      <div
        className={`flex items-center justify-center gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-4 py-3 ${className}`}
      >
        <ShieldIcon className="h-4 w-4 flex-shrink-0 text-amber-600" />
        <p className="text-sm font-medium text-amber-900">
          For guidance only — not a substitute for pharmacist or medical advice.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`flex items-start gap-4 rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 to-amber-50/40 p-5 ${className}`}
    >
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
        <ShieldIcon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-amber-900">Important medical notice</h3>
        <p className="mt-1 text-sm leading-relaxed text-amber-800/90">
          This tool provides general information only and does not diagnose, treat, or prescribe.
          Always consult a pharmacist or healthcare provider for medical advice.
        </p>
      </div>
    </div>
  );
}

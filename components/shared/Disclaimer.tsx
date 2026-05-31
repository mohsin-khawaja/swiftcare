import React from 'react';

interface DisclaimerProps {
  className?: string;
  variant?: 'default' | 'compact';
}

export default function Disclaimer({ className = '', variant = 'default' }: DisclaimerProps) {
  if (variant === 'compact') {
    return (
      <div className={`bg-amber-50 border border-amber-200 rounded-lg p-3 ${className}`}>
        <p className="text-xs text-amber-900 text-center">
          ⚠️ This tool does not replace pharmacist or medical advice.
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-amber-50 border-l-4 border-amber-400 p-6 rounded-r-lg ${className}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="h-6 w-6 text-amber-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div className="ml-4">
          <h3 className="text-lg font-medium text-amber-900">Important Notice</h3>
          <div className="mt-2 text-base text-amber-800">
            <p>
              This tool provides general information only and does not diagnose, treat, or
              prescribe. Always consult a pharmacist or healthcare provider for medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { LucideIcon } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
}

/**
 * Centered empty / restart state — shown when there is no active session
 * (e.g. a results page opened directly) so the kiosk never looks broken.
 */
export default function EmptyState({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="app-bg screen-min flex items-center justify-center p-6">
      <div className="surface-card w-full max-w-md p-9 text-center sm:p-10">
        <div className="mx-auto mb-6 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#eef4fa] to-[#e3eef8] text-[#0a7ea4]">
          <Icon className="h-10 w-10" strokeWidth={1.75} />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
        <p className="mx-auto mb-8 max-w-sm text-[15px] leading-relaxed text-[#5b6b80]">
          {message}
        </p>
        <Button variant="primary" size="large" fullWidth onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}

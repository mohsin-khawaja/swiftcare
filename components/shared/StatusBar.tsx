import { Cross, ShieldCheck } from 'lucide-react';

/**
 * Thin global status bar shown at the very top of every screen.
 * Brand on the left, trust signal on the right.
 */
export default function StatusBar() {
  return (
    <div
      className="no-print sticky top-0 z-50 flex h-[var(--statusbar-h)] items-center justify-between border-b border-white/10 bg-[#0a2a3f]/95 px-4 text-white backdrop-blur sm:px-6"
      role="banner"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-[#0e9f82] to-[#0a7ea4] shadow-sm">
          <Cross className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </span>
        <span className="text-sm font-semibold tracking-tight">SwiftCare OTC</span>
      </div>

      <div className="flex items-center gap-1.5 text-white/75">
        <ShieldCheck className="h-4 w-4 text-emerald-300" strokeWidth={2} />
        <span className="text-xs font-medium sm:text-sm">Pharmacist-reviewed guidance</span>
      </div>
    </div>
  );
}

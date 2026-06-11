'use client';

import { useRouter } from 'next/navigation';
import { Activity, Bell, LogOut, type LucideIcon } from 'lucide-react';

export interface AdminNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Scroll to a section, or navigate to another route. */
  onClick: () => void;
}

interface AdminShellProps {
  title: string;
  subtitle: string;
  nav: AdminNavItem[];
  /** id of the currently active in-page section (cross-links won't match). */
  activeNav: string;
  /** Extra controls rendered in the topbar, left of the bell + identity pill. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Figma admin console chrome: navy sidebar + frosted topbar.
 * Shared by the dashboard and the analytics views so they stay in lockstep.
 */
export default function AdminShell({
  title,
  subtitle,
  nav,
  activeNav,
  actions,
  children,
}: AdminShellProps) {
  const router = useRouter();

  return (
    <div className="app-bg screen-min flex">
      {/* ---------- Sidebar (desktop) ---------- */}
      <aside className="admin-sidebar sticky top-[var(--statusbar-h)] hidden h-[calc(100vh-var(--statusbar-h))] w-64 shrink-0 flex-col lg:flex">
        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0e6ba8] to-[#0abfbc]">
            <Activity className="h-[18px] w-[18px] text-white" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <p className="text-[0.95rem] font-bold text-white">SwiftCare OTC</p>
            <p className="text-[0.72rem] text-[#4a6785]">Admin Console</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {nav.map(({ id, label, icon: Icon, onClick }) => (
            <button
              key={id}
              type="button"
              onClick={onClick}
              data-active={activeNav === id}
              className="admin-navlink flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[0.92rem] font-medium transition-all"
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} />
              {label}
            </button>
          ))}
        </nav>

        {/* Exit */}
        <div className="border-t border-white/[0.06] px-3 py-4">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[0.92rem] text-[rgba(232,244,251,0.5)] transition-all hover:text-[rgba(232,244,251,0.85)]"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.8} />
            Exit to Kiosk
          </button>
        </div>
      </aside>

      {/* ---------- Main ---------- */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <div className="admin-topbar sticky top-[var(--statusbar-h)] z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] shadow-lg shadow-[#0a7ea4]/25 lg:hidden">
              <Activity className="h-5 w-5 text-white" strokeWidth={1.9} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#0d1f3c] sm:text-2xl">
                {title}
              </h1>
              <p className="text-sm text-[#4a6785]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {actions}
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#0e6ba8]/10 bg-[#e8f4fb] text-[#0e6ba8] transition-colors hover:bg-[#daedf9]"
              title="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>
            <div className="flex items-center gap-2 rounded-xl border border-[#0e6ba8]/10 bg-[#e8f4fb] px-2.5 py-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0e6ba8] to-[#0abfbc] text-[0.7rem] font-bold text-white">
                RX
              </span>
              <span className="hidden text-sm font-medium text-[#0d1f3c] sm:inline">
                Pharmacy Admin
              </span>
            </div>
          </div>
        </div>

        {/* Mobile nav strip (sidebar is hidden below lg) */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#0e6ba8]/10 bg-white/70 px-4 py-2.5 lg:hidden">
          {nav.map(({ id, label, icon: Icon, onClick }) => (
            <button
              key={id}
              type="button"
              onClick={onClick}
              data-active={activeNav === id}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#0e6ba8]/15 bg-white px-3.5 py-1.5 text-sm font-medium text-[#4a6785] transition-colors data-[active=true]:border-transparent data-[active=true]:bg-gradient-to-br data-[active=true]:from-[#0e6ba8] data-[active=true]:to-[#0abfbc] data-[active=true]:text-white"
            >
              <Icon className="h-4 w-4" strokeWidth={1.8} />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col gap-6 px-5 py-6 sm:px-8">{children}</div>
      </main>
    </div>
  );
}

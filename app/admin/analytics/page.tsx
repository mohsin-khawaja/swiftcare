'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Lightbulb,
  LineChart,
  Loader2,
  Package,
  Pill,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import Button from '@/components/shared/Button';
import Card from '@/components/shared/Card';
import AdminShell, { AdminNavItem } from '@/components/admin/AdminShell';
import {
  AnalyticsSummary,
  PersistedSession,
  TREND_DAYS,
  Tally,
  TrendPoint,
  clearPersistedSessions,
  getPersistedSessions,
  summarize,
} from '@/lib/persistence';
import { loadInventory } from '@/lib/inventory';
import type { AdminInsightsResult } from '@/lib/ai/insights';

/** Stock at or below this level is flagged as "low" for restock insights. */
const LOW_STOCK_THRESHOLD = 25;

const EMPTY_SUMMARY = summarize([]);

const CATEGORY_LABELS: Record<string, string> = {
  headache: 'Headache',
  'cough-cold': 'Cough / Cold',
  allergies: 'Allergies',
};

export default function AnalyticsDashboard() {
  const router = useRouter();

  const [sessions, setSessions] = useState<PersistedSession[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(EMPTY_SUMMARY);
  const [activeNav, setActiveNav] = useState<string>('insights');
  const [insights, setInsights] = useState<AdminInsightsResult | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  useEffect(() => {
    const stored = getPersistedSessions();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessions(stored);
    setAnalytics(summarize(stored));
  }, []);

  // Ask the Admin AI Insights agent to analyze the aggregate operations data.
  // Aggregate-only and non-PII; never blocks the dashboard and degrades to
  // deterministic heuristics when AI is unavailable.
  useEffect(() => {
    if (analytics.total === 0) return;

    const products = loadInventory();
    const inventory = {
      totalProducts: products.length,
      outOfStock: products.filter((p) => !p.inStock).map((p) => p.name),
      lowStock: products
        .filter((p) => p.inStock && p.stockLevel <= LOW_STOCK_THRESHOLD)
        .map((p) => p.name),
    };

    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInsightsLoading(true);
    fetch('/api/admin-insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        total: analytics.total,
        today: analytics.today,
        recommendations: analytics.recommendations,
        escalations: analytics.escalations,
        escalationRate: analytics.escalationRate,
        byCategory: analytics.byCategory,
        topSymptoms: analytics.topSymptoms,
        topProducts: analytics.topProducts,
        topEscalationReasons: analytics.topEscalationReasons,
        trend: analytics.trend,
        inventory,
      }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<AdminInsightsResult>) : null))
      .then((data) => setInsights(data))
      .catch(() => {
        /* network error — leave the insights card hidden */
      })
      .finally(() => setInsightsLoading(false));

    return () => controller.abort();
  }, [analytics]);

  const handleClear = () => {
    if (!confirm('Permanently clear all recorded sessions on this device?')) return;
    clearPersistedSessions();
    setSessions([]);
    setAnalytics(summarize([]));
  };

  const goToSection = (id: string) => {
    setActiveNav(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const nav: AdminNavItem[] = [
    { id: 'insights', label: 'AI Insights', icon: Lightbulb, onClick: () => goToSection('insights') },
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, onClick: () => goToSection('overview') },
    { id: 'trends', label: 'Trends', icon: LineChart, onClick: () => goToSection('trends') },
    { id: 'breakdowns', label: 'Breakdowns', icon: Activity, onClick: () => goToSection('breakdowns') },
    { id: 'sessions', label: 'Sessions', icon: Users, onClick: () => goToSection('sessions') },
    { id: 'inventory', label: 'Inventory', icon: Package, onClick: () => router.push('/admin') },
  ];

  const escalationPct = Math.round(analytics.escalationRate * 100);

  const recentSessions = useMemo(
    () => [...sessions].sort((a, b) => b.completedAt - a.completedAt).slice(0, 12),
    [sessions]
  );

  // Honest period-over-period deltas: second half of the trend window vs. first half.
  const deltas = useMemo(() => trendDeltas(analytics.trend), [analytics.trend]);

  const clearAction =
    analytics.total > 0 ? (
      <button
        type="button"
        onClick={handleClear}
        title="Clear all recorded sessions"
        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-[#5b6b80] transition-colors hover:border-[#e5484d] hover:text-[#e5484d]"
      >
        <Trash2 className="h-4 w-4" strokeWidth={2} />
        <span className="hidden sm:inline">Clear data</span>
      </button>
    ) : undefined;

  return (
    <AdminShell
      title="Analytics Overview"
      subtitle={`Last ${TREND_DAYS} days — recorded on this kiosk`}
      nav={nav}
      activeNav={activeNav}
      actions={clearAction}
    >
      {analytics.total === 0 ? (
        <Card padding="large" className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf3fc]">
            <Activity className="h-7 w-7 text-[#0a7ea4]" strokeWidth={1.9} />
          </div>
          <h2 className="text-xl font-bold text-gray-900">No sessions recorded yet</h2>
          <p className="mt-2 text-[#5b6b80]">
            Completed kiosk consultations will appear here with full trends and breakdowns.
          </p>
          <div className="mt-6">
            <Button variant="primary" size="small" onClick={() => router.push('/kiosk')}>
              Open the kiosk
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* ---------- AI Insights ---------- */}
          <section id="section-insights" className="scroll-mt-24">
            <InsightsPanel loading={insightsLoading} result={insights} />
          </section>

          {/* ---------- Overview cards ---------- */}
          <section id="section-overview" className="scroll-mt-24">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <OverviewCard
                label="Total Sessions"
                value={analytics.total}
                icon={<Users size={22} strokeWidth={1.8} />}
                color="#0e6ba8"
                bg="linear-gradient(135deg, #dceefa, #c8e6fa)"
                change={deltas.sessions}
              />
              <OverviewCard
                label="Recommendations"
                value={analytics.recommendations}
                icon={<Package size={22} strokeWidth={1.8} />}
                color="#52b788"
                bg="linear-gradient(135deg, #d8f3e5, #b9e8cc)"
                change={deltas.recommendations}
              />
              <OverviewCard
                label="Escalations"
                value={analytics.escalations}
                icon={<ClipboardList size={22} strokeWidth={1.8} />}
                color="#0abfbc"
                bg="linear-gradient(135deg, #d6f5f5, #b8eeee)"
                change={deltas.escalations}
                inverse
              />
              <OverviewCard
                label="Escalation Rate"
                value={`${escalationPct}%`}
                icon={<Activity size={22} strokeWidth={1.8} />}
                color="#f5a623"
                bg="linear-gradient(135deg, #fef3e2, #fde8b8)"
                change={deltas.escalationRate}
                inverse
              />
            </div>
          </section>

          {/* ---------- Trends ---------- */}
          <section id="section-trends" className="grid scroll-mt-24 gap-4 lg:grid-cols-2">
            <ChartPanel
              title="Daily Usage Trend"
              subtitle={`Last ${TREND_DAYS} days`}
              icon={<CalendarDays className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />}
            >
              <UsageBars trend={analytics.trend} />
            </ChartPanel>

            <ChartPanel
              title="Escalation Trend"
              subtitle={`Last ${TREND_DAYS} days`}
              icon={<LineChart className="h-5 w-5 text-[#e5484d]" strokeWidth={2} />}
            >
              <EscalationTrend trend={analytics.trend} />
            </ChartPanel>
          </section>

          {/* ---------- Breakdowns ---------- */}
          <section id="section-breakdowns" className="grid scroll-mt-24 gap-4 lg:grid-cols-2">
            <ChartPanel
              title="Most Common Symptoms"
              icon={<Activity className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />}
            >
              <RankedBars
                items={analytics.topSymptoms}
                empty="No symptoms recorded yet."
                barClass="from-[#0b5cad] to-[#0a7ea4]"
              />
            </ChartPanel>

            <ChartPanel
              title="Most Recommended Products"
              icon={<Pill className="h-5 w-5 text-[#0e9f82]" strokeWidth={2} />}
            >
              <RankedBars
                items={analytics.topProducts}
                empty="No recommendations recorded yet."
                barClass="from-[#0e9f82] to-[#109e8a]"
              />
            </ChartPanel>

            <ChartPanel
              title="Symptom Categories"
              icon={<ClipboardList className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />}
            >
              <RankedBars
                items={analytics.byCategory}
                total={analytics.total}
                empty="No sessions yet."
                barClass="from-[#0b5cad] to-[#0a7ea4]"
              />
            </ChartPanel>

            <ChartPanel
              title="Top Escalation Reasons"
              icon={<ShieldAlert className="h-5 w-5 text-[#e5484d]" strokeWidth={2} />}
            >
              {analytics.topEscalationReasons.length === 0 ? (
                <p className="text-sm text-[#5b6b80]">No escalations recorded yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {analytics.topEscalationReasons.map((reason) => (
                    <li key={reason.label} className="flex items-start justify-between gap-3 text-sm">
                      <span className="flex items-start gap-2 text-gray-700">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500"
                          strokeWidth={2}
                        />
                        {reason.label}
                      </span>
                      <span className="font-semibold text-gray-900">{reason.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </ChartPanel>
          </section>

          {/* ---------- Recent sessions ---------- */}
          <section id="section-sessions" className="scroll-mt-24">
            <div className="mb-3 flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />
              <div>
                <h2 className="text-xl font-bold tracking-tight text-gray-900">Recent Sessions</h2>
                <p className="text-sm text-[#5b6b80]">
                  The {recentSessions.length} most recent consultations
                </p>
              </div>
            </div>

            <Card padding="small" className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="px-4 py-3.5">Time</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Outcome</th>
                    <th className="px-4 py-3.5">Result / Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSessions.map((s) => (
                    <tr key={s.id} className="border-b border-gray-100 align-top hover:bg-gray-50">
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                        {formatTimestamp(s.completedAt)}
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {CATEGORY_LABELS[s.category] ?? s.category}
                      </td>
                      <td className="px-4 py-4">
                        {s.escalation ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-[#dc2626]">
                            <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.25} />
                            Escalated
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-[#00805a]">
                            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.25} />
                            Recommended
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {s.escalation ? (
                          <span>{s.escalation.reason}</span>
                        ) : s.recommendation.productNames.length > 0 ? (
                          <span>{s.recommendation.productNames.join(', ')}</span>
                        ) : (
                          <span className="text-[#7a899c]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </section>
        </>
      )}

      <p className="text-sm text-gray-500">
        Sessions are stored locally on this kiosk device. A multi-kiosk deployment would sync these
        to a shared backend for fleet-wide reporting.
      </p>

      {/* Disclaimer */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm text-amber-900">
          ⚠️ This tool provides general information only and does not diagnose, treat, or prescribe.
          Always consult a pharmacist or healthcare provider for medical advice.
        </p>
      </div>
    </AdminShell>
  );
}

// ---------------------------------------------------------------------------
// Trend deltas — second half of the window vs. first half (honest, data-driven)
// ---------------------------------------------------------------------------

interface Deltas {
  sessions: number | null;
  recommendations: number | null;
  escalations: number | null;
  escalationRate: number | null;
}

function trendDeltas(trend: TrendPoint[]): Deltas {
  if (trend.length < 4) {
    return { sessions: null, recommendations: null, escalations: null, escalationRate: null };
  }
  const mid = Math.floor(trend.length / 2);
  const sum = (slice: TrendPoint[], key: 'sessions' | 'escalations') =>
    slice.reduce((acc, d) => acc + d[key], 0);

  const first = trend.slice(0, mid);
  const second = trend.slice(mid);

  const fS = sum(first, 'sessions');
  const sS = sum(second, 'sessions');
  const fE = sum(first, 'escalations');
  const sE = sum(second, 'escalations');

  const pct = (curr: number, prev: number): number | null => {
    if (prev === 0) return curr === 0 ? 0 : null; // no baseline → no chip
    return Math.round(((curr - prev) / prev) * 1000) / 10;
  };

  const fRate = fS === 0 ? 0 : (fE / fS) * 100;
  const sRate = sS === 0 ? 0 : (sE / sS) * 100;

  return {
    sessions: pct(sS, fS),
    recommendations: pct(sS - sE, fS - fE),
    escalations: pct(sE, fE),
    escalationRate: fRate === 0 ? null : Math.round((sRate - fRate) * 10) / 10,
  };
}

// ---------------------------------------------------------------------------
// Presentational pieces
// ---------------------------------------------------------------------------

/** AI-generated operational insights (with deterministic-heuristic fallback). */
function InsightsPanel({
  loading,
  result,
}: {
  loading: boolean;
  result: AdminInsightsResult | null;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#dfe7ff] bg-gradient-to-br from-[#f3f6ff] to-[#eef7f6]">
      <div className="flex items-center justify-between gap-3 border-b border-[#e4ebfb] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c5cff] to-[#0a7ea4] text-white shadow-sm">
            <Lightbulb className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">AI Operations Insights</p>
            <p className="text-xs text-[#7a899c]">Aggregate trends — not clinical advice</p>
          </div>
        </div>
        {result && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-medium text-[#5b46cc]">
            <Sparkles className="h-3 w-3" strokeWidth={2} />
            {result.source === 'ai' ? 'AI summary' : 'Heuristic'}
          </span>
        )}
      </div>
      <div className="px-5 py-4">
        {loading && !result ? (
          <div className="flex items-center gap-2 text-[15px] text-[#5b6b80]">
            <Loader2 className="h-4 w-4 animate-spin text-[#7c5cff]" strokeWidth={2} />
            Analyzing kiosk operations…
          </div>
        ) : (
          <ul className="space-y-2.5">
            {result?.insights.map((insight, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-gray-800">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gradient-to-br from-[#7c5cff] to-[#0a7ea4]"
                />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function OverviewCard({
  label,
  value,
  icon,
  color,
  bg,
  change,
  inverse = false,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  change: number | null;
  inverse?: boolean;
}) {
  // For most metrics "up" is good; for escalations / escalation rate, "up" is bad.
  const up = change !== null && change > 0;
  const isGood = change === null || change === 0 ? null : up !== inverse;
  const chipColor = isGood === null ? '#7a899c' : isGood ? '#52b788' : '#e05c5c';

  return (
    <div className="surface-card hover-lift p-5">
      <div className="mb-3 flex items-center justify-between">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{ background: bg, color }}
        >
          {icon}
        </span>
        {change !== null && (
          <span className="flex items-center gap-1 text-sm font-semibold" style={{ color: chipColor }}>
            {up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-[2rem] font-extrabold leading-none tracking-tight text-[#0d1f3c]">{value}</p>
      <p className="mt-1.5 text-[0.82rem] text-[#4a6785]">{label}</p>
    </div>
  );
}

function ChartPanel({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="surface-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900">
          {icon}
          {title}
        </h3>
        {subtitle && <span className="text-sm text-[#5b6b80]">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}

/** Vertical bars for daily session volume. */
function UsageBars({ trend }: { trend: TrendPoint[] }) {
  const max = Math.max(1, ...trend.map((d) => d.sessions));
  return (
    <div className="flex items-end justify-between gap-1.5" style={{ height: 150 }}>
      {trend.map((day) => (
        <div key={day.date} className="flex flex-1 flex-col items-center justify-end gap-2">
          <span className="text-[11px] font-semibold text-gray-700">{day.sessions || ''}</span>
          <div className="flex w-full items-end justify-center" style={{ height: 104 }}>
            <div
              className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#0b5cad] to-[#0a7ea4] transition-all"
              style={{
                height: `${(day.sessions / max) * 100}%`,
                minHeight: day.sessions > 0 ? 6 : 2,
              }}
              title={`${day.date}: ${day.sessions} session(s)`}
            />
          </div>
          <span className="text-[10px] font-medium text-[#7a899c]">{day.label}</span>
        </div>
      ))}
    </div>
  );
}

/** SVG area + line chart for the daily escalation trend. */
function EscalationTrend({ trend }: { trend: TrendPoint[] }) {
  const width = 100;
  const height = 48;
  const pad = 4;
  const max = Math.max(1, ...trend.map((d) => d.escalations));
  const n = trend.length;

  const x = (i: number) => (n <= 1 ? width / 2 : pad + (i * (width - pad * 2)) / (n - 1));
  const y = (v: number) => height - pad - (v / max) * (height - pad * 2);

  const linePoints = trend.map((d, i) => `${x(i)},${y(d.escalations)}`).join(' ');
  const areaPoints = `${pad},${height - pad} ${linePoints} ${width - pad},${height - pad}`;
  const totalEscalations = trend.reduce((sum, d) => sum + d.escalations, 0);

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full"
        style={{ height: 150 }}
      >
        <defs>
          <linearGradient id="escFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e5484d" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#e5484d" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#escFill)" />
        <polyline
          points={linePoints}
          fill="none"
          stroke="#e5484d"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {trend.map((d, i) => (
          <circle
            key={d.date}
            cx={x(i)}
            cy={y(d.escalations)}
            r={1.4}
            fill="#e5484d"
            vectorEffect="non-scaling-stroke"
          >
            <title>{`${d.date}: ${d.escalations} escalation(s)`}</title>
          </circle>
        ))}
      </svg>
      <div className="mt-3 flex items-center justify-between text-xs text-[#7a899c]">
        <span>{trend[0]?.label}</span>
        <span className="font-medium text-[#5b6b80]">
          {totalEscalations} escalation{totalEscalations === 1 ? '' : 's'} in {n} days
        </span>
        <span>{trend[n - 1]?.label}</span>
      </div>
    </div>
  );
}

/** Horizontal ranked bars for tallies. Pass `total` to label as a share. */
function RankedBars({
  items,
  empty,
  barClass,
  total,
}: {
  items: Tally[];
  empty: string;
  barClass: string;
  total?: number;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[#5b6b80]">{empty}</p>;
  }
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = total
          ? Math.round((item.count / total) * 100)
          : Math.round((item.count / max) * 100);
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">{item.label}</span>
              <span className="font-semibold text-gray-900">
                {total ? (
                  <>
                    {Math.round((item.count / total) * 100)}%{' '}
                    <span className="font-normal text-[#7a899c]">({item.count})</span>
                  </>
                ) : (
                  item.count
                )}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-2 rounded-full bg-gradient-to-r ${barClass}`}
                style={{ width: `${Math.max(pct, 4)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatTimestamp(ms: number): string {
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

import { Recommendation } from './types/recommendation';

/**
 * Privacy-safe, client-side usage analytics for the kiosk.
 *
 * We deliberately store NO personal health information — no raw answers, no
 * age, no free text. Each record keeps only the category, the outcome, the
 * non-diagnostic red-flag labels, and which product IDs were recommended.
 *
 * Persistence is localStorage on the kiosk device. A multi-kiosk deployment
 * would forward these same events to a backend; the shape is intentionally
 * small and serializable so that swap is easy later.
 */

const STORAGE_KEY = 'swiftcare_analytics';

export interface SessionRecord {
  id: string;
  /** Epoch milliseconds. */
  timestamp: number;
  category: string;
  outcome: 'safe' | 'escalate';
  /** Non-diagnostic red-flag labels that triggered escalation (if any). */
  redFlags: string[];
  /** IDs of products recommended (empty when escalated). */
  productIds: string[];
  /** Chief-complaint symptoms the patient selected (not identifying). */
  symptoms: string[];
}

export interface AnalyticsSummary {
  total: number;
  today: number;
  recommendations: number;
  escalations: number;
  /** 0..1 share of sessions that escalated. */
  escalationRate: number;
  byCategory: Record<string, number>;
  topRedFlags: Array<{ label: string; count: number }>;
  topProducts: Array<{ id: string; count: number }>;
  /** Most frequently reported chief-complaint symptoms. */
  topSymptoms: Array<{ label: string; count: number }>;
  /** Session counts for the last 7 days (oldest first). */
  daily: Array<{ label: string; count: number }>;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Append a completed session to the local log. Safe to call during SSR (no-op). */
export function logSession(
  category: string,
  recommendation: Recommendation,
  symptoms: string[] = []
): void {
  if (typeof window === 'undefined') return;

  const record: SessionRecord = {
    id: generateId(),
    timestamp: Date.now(),
    category,
    outcome: recommendation.status,
    redFlags: recommendation.redFlags ?? [],
    productIds: (recommendation.products ?? []).map((p) => p.id),
    symptoms,
  };

  const sessions = getSessions();
  sessions.push(record);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Storage full or unavailable — analytics is best-effort, never blocks UX.
  }
}

/** Read all logged sessions (most-recent order preserved as inserted). */
export function getSessions(): SessionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SessionRecord[]) : [];
  } catch {
    return [];
  }
}

/** Remove all logged sessions. */
export function clearSessions(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

function isToday(timestamp: number): boolean {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return timestamp >= start;
}

function topCounts(items: string[], limit: number): Array<{ id: string; count: number }> {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/** Session counts per day for the trailing 7 days (oldest first). */
function dailyUsage(sessions: SessionRecord[]): Array<{ label: string; count: number }> {
  const now = new Date();
  const days: Array<{ label: string; count: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const start = day.getTime();
    const end = start + 24 * 60 * 60 * 1000;
    days.push({
      label: day.toLocaleDateString(undefined, { weekday: 'short' }),
      count: sessions.filter((s) => s.timestamp >= start && s.timestamp < end).length,
    });
  }
  return days;
}

/** Aggregate a set of sessions into dashboard-ready stats. */
export function summarize(sessions: SessionRecord[]): AnalyticsSummary {
  const total = sessions.length;
  const escalations = sessions.filter((s) => s.outcome === 'escalate').length;
  const recommendations = total - escalations;

  const byCategory: Record<string, number> = {};
  for (const s of sessions) {
    byCategory[s.category] = (byCategory[s.category] ?? 0) + 1;
  }

  const topRedFlags = topCounts(
    sessions.flatMap((s) => s.redFlags),
    5
  ).map(({ id, count }) => ({ label: id, count }));

  const topProducts = topCounts(
    sessions.flatMap((s) => s.productIds),
    5
  );

  // `symptoms` was added later — guard records logged before it existed.
  const topSymptoms = topCounts(
    sessions.flatMap((s) => s.symptoms ?? []),
    6
  ).map(({ id, count }) => ({ label: id, count }));

  return {
    total,
    today: sessions.filter((s) => isToday(s.timestamp)).length,
    recommendations,
    escalations,
    escalationRate: total === 0 ? 0 : escalations / total,
    byCategory,
    topRedFlags,
    topProducts,
    topSymptoms,
    daily: dailyUsage(sessions),
  };
}

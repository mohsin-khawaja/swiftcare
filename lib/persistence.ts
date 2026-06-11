import { Question } from './types/question';
import { Recommendation } from './types/recommendation';
import { Answer, ResponseMap } from './types/user-response';

/**
 * Phase 10 — Persistence & Analytics.
 *
 * A self-contained, local persistence layer for completed kiosk consultations.
 * Where `lib/analytics.ts` keeps a deliberately minimal, PHI-free event log for
 * the at-a-glance admin overview, this module persists the *full* operational
 * record of each session — the questionnaire answers, the recommendation
 * result, the escalation reason, and timestamps — to power the dedicated
 * Analytics (operations) dashboard.
 *
 * Storage is localStorage on the kiosk device, accessed through a small
 * `kioskStore` abstraction so a multi-kiosk deployment can swap in a shared
 * backend without touching call sites. All reads/writes are SSR-safe (no-op on
 * the server) and best-effort — analytics must never block or break the
 * patient-facing flow.
 */

const STORAGE_KEY = 'swiftcare_sessions';

/** Minimal storage abstraction — swap this for a network client later. */
const kioskStore = {
  read(key: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  write(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage full or unavailable — persistence is best-effort.
    }
  },
  remove(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

// ---------------------------------------------------------------------------
// Data models
// ---------------------------------------------------------------------------

/** A single questionnaire answer, captured with its question text for display. */
export interface PersistedAnswer {
  questionId: string;
  question: string;
  /** Normalized to a display string regardless of the question type. */
  answer: string;
}

/** The recommendation result attached to a session. */
export interface PersistedRecommendation {
  status: 'safe' | 'escalate';
  /** Catalog IDs of the recommended products (empty when escalated). */
  productIds: string[];
  /** Product names, captured at recommendation time for stable reporting. */
  productNames: string[];
  /** General, non-diagnostic safety notes shown to the patient. */
  safetyNotes: string[];
}

/** The escalation record — present only when a session was referred. */
export interface PersistedEscalation {
  /** Generic, non-diagnostic reason shown to the patient. */
  reason: string;
  /** Non-diagnostic red-flag labels that triggered the referral. */
  redFlags: string[];
}

/** A fully persisted kiosk consultation. */
export interface PersistedSession {
  id: string;
  /** Symptom category chosen by the patient (e.g. "headache"). */
  category: string;
  /** Chief-complaint symptoms the patient selected (non-identifying). */
  symptoms: string[];
  /** The questionnaire answers for this session. */
  answers: PersistedAnswer[];
  /** The recommendation result. */
  recommendation: PersistedRecommendation;
  /** Escalation details, or null when a recommendation was given. */
  escalation: PersistedEscalation | null;
  /** Epoch ms — when the questionnaire was started. */
  startedAt: number;
  /** Epoch ms — when the result was produced. */
  completedAt: number;
}

// ---------------------------------------------------------------------------
// Capture
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `sess_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `sess_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Render any answer type as a single human-readable string. */
function formatAnswer(answer: Answer): string {
  if (Array.isArray(answer)) return answer.join(', ');
  return String(answer);
}

/** Build the persisted answer list from the live questions + response map. */
function buildAnswers(questions: Question[], responses: ResponseMap): PersistedAnswer[] {
  return questions
    .filter((q) => responses[q.id] !== undefined && responses[q.id] !== '')
    .map((q) => ({
      questionId: q.id,
      question: q.text,
      answer: formatAnswer(responses[q.id]),
    }));
}

export interface SaveSessionInput {
  category: string;
  questions: Question[];
  responses: ResponseMap;
  recommendation: Recommendation;
  symptoms: string[];
  /** Epoch ms when the questionnaire began; defaults to now. */
  startedAt?: number;
}

/**
 * Persist a completed consultation. Safe to call during SSR (no-op) and never
 * throws — a failed write simply means the record won't survive a reload.
 */
export function saveSession(input: SaveSessionInput): void {
  if (typeof window === 'undefined') return;

  const { category, questions, responses, recommendation, symptoms } = input;
  const now = Date.now();

  const session: PersistedSession = {
    id: generateId(),
    category,
    symptoms,
    answers: buildAnswers(questions, responses),
    recommendation: {
      status: recommendation.status,
      productIds: (recommendation.products ?? []).map((p) => p.id),
      productNames: (recommendation.products ?? []).map((p) => p.name),
      safetyNotes: recommendation.safetyNotes ?? [],
    },
    escalation:
      recommendation.status === 'escalate'
        ? {
            reason: recommendation.escalationReason ?? 'Pharmacist review recommended',
            redFlags: recommendation.redFlags ?? [],
          }
        : null,
    startedAt: input.startedAt ?? now,
    completedAt: now,
  };

  const sessions = getPersistedSessions();
  sessions.push(session);
  kioskStore.write(STORAGE_KEY, JSON.stringify(sessions));
}

/** Read all persisted sessions (insertion order preserved). */
export function getPersistedSessions(): PersistedSession[] {
  const raw = kioskStore.read(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PersistedSession[]) : [];
  } catch {
    return [];
  }
}

/** Permanently remove all persisted sessions on this device. */
export function clearPersistedSessions(): void {
  kioskStore.remove(STORAGE_KEY);
}

// ---------------------------------------------------------------------------
// Aggregation for the dashboard
// ---------------------------------------------------------------------------

/** A labelled count, used for ranked lists and bar charts. */
export interface Tally {
  label: string;
  count: number;
}

/** One day in a trend series. */
export interface TrendPoint {
  /** Short weekday/day label for the axis. */
  label: string;
  /** ISO date (YYYY-MM-DD) for keys/tooltips. */
  date: string;
  sessions: number;
  escalations: number;
}

export interface AnalyticsSummary {
  total: number;
  today: number;
  recommendations: number;
  escalations: number;
  /** 0..1 share of sessions that escalated. */
  escalationRate: number;
  byCategory: Tally[];
  topSymptoms: Tally[];
  topProducts: Tally[];
  topEscalationReasons: Tally[];
  /** Daily session + escalation counts (oldest first). */
  trend: TrendPoint[];
}

function startOfToday(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

function tally(items: string[], limit?: number): Tally[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  const sorted = [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
  return limit ? sorted.slice(0, limit) : sorted;
}

/** Build a session/escalation trend for the trailing `days` days (oldest first). */
function buildTrend(sessions: PersistedSession[], days: number): TrendPoint[] {
  const now = new Date();
  const points: TrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const start = day.getTime();
    const end = start + 24 * 60 * 60 * 1000;
    const inDay = sessions.filter((s) => s.completedAt >= start && s.completedAt < end);
    points.push({
      label: day.toLocaleDateString(undefined, { weekday: 'short' }),
      date: day.toISOString().slice(0, 10),
      sessions: inDay.length,
      escalations: inDay.filter((s) => s.escalation !== null).length,
    });
  }
  return points;
}

/** Number of days shown in the usage / escalation trend charts. */
export const TREND_DAYS = 14;

/** Aggregate persisted sessions into dashboard-ready statistics. */
export function summarize(sessions: PersistedSession[]): AnalyticsSummary {
  const total = sessions.length;
  const escalations = sessions.filter((s) => s.escalation !== null).length;
  const recommendations = total - escalations;
  const todayStart = startOfToday();

  const categoryLabels: Record<string, string> = {
    headache: 'Headache',
    'cough-cold': 'Cough / Cold',
    allergies: 'Allergies',
  };

  return {
    total,
    today: sessions.filter((s) => s.completedAt >= todayStart).length,
    recommendations,
    escalations,
    escalationRate: total === 0 ? 0 : escalations / total,
    byCategory: tally(sessions.map((s) => s.category)).map((t) => ({
      ...t,
      label: categoryLabels[t.label] ?? t.label,
    })),
    topSymptoms: tally(sessions.flatMap((s) => s.symptoms ?? []), 6),
    topProducts: tally(sessions.flatMap((s) => s.recommendation.productNames), 6),
    topEscalationReasons: tally(
      sessions.flatMap((s) => s.escalation?.redFlags ?? []),
      6
    ),
    trend: buildTrend(sessions, TREND_DAYS),
  };
}

/**
 * Admin AI Insights Agent (server-side).
 *
 * Analyzes AGGREGATE pharmacy-operations data — session volume, recommendation
 * and escalation trends, and inventory levels — and produces short operational
 * insights for staff (traffic, popular products, escalation patterns, restocking).
 *
 * Hard boundary: this agent only ever discusses aggregate operations. It must
 * never make clinical recommendations, diagnose, or comment on individuals. Like
 * the rest of the AI layer, it falls back to deterministic heuristics when no API
 * key is set, so the dashboard always shows something useful.
 */
import type { Tally, TrendPoint } from '@/lib/persistence';
import { generateText } from './llm-client';
import { auditAIText } from './safety-audit';

export interface InventoryStatus {
  totalProducts: number;
  /** Product names currently out of stock. */
  outOfStock: string[];
  /** Product names at or below the low-stock threshold. */
  lowStock: string[];
}

export interface AdminInsightsInput {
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
  trend: TrendPoint[];
  inventory: InventoryStatus;
}

export interface AdminInsightsResult {
  insights: string[];
  source: 'ai' | 'template';
}

const INSIGHTS_SYSTEM =
  'You are a pharmacy operations analyst for an OTC self-service kiosk. You analyze ' +
  'AGGREGATE operational data only and write short insights for pharmacy staff.\n\n' +
  'STRICT RULES — follow all of them:\n' +
  '1. Do NOT make clinical recommendations, suggest treatments, or give medical advice.\n' +
  '2. Do NOT diagnose or comment on any individual patient.\n' +
  '3. Discuss ONLY aggregate operations: traffic trends, popular products, escalation ' +
  'patterns, inventory and restocking, and staffing implications.\n' +
  '4. Base every statement strictly on the numbers provided — never invent data.\n' +
  '5. Be specific and quantitative; cite the numbers (counts, %, day names).\n' +
  '6. Output 4–6 insights, each a single sentence on its own line starting with "- ". ' +
  'No preamble, no headings, no markdown beyond the leading dash.';

// ---------------------------------------------------------------------------
// Derived metrics shared by the prompt and the deterministic fallback
// ---------------------------------------------------------------------------

/** Sum a trend key across points whose ISO date falls on a weekend (Sat/Sun). */
function splitWeekend(trend: TrendPoint[]) {
  let weekendSessions = 0;
  let weekendEsc = 0;
  let weekdaySessions = 0;
  let weekdayEsc = 0;
  let weekendDays = 0;
  let weekdayDays = 0;

  for (const p of trend) {
    const day = new Date(`${p.date}T00:00:00Z`).getUTCDay(); // 0 Sun … 6 Sat
    const isWeekend = day === 0 || day === 6;
    if (isWeekend) {
      weekendSessions += p.sessions;
      weekendEsc += p.escalations;
      weekendDays++;
    } else {
      weekdaySessions += p.sessions;
      weekdayEsc += p.escalations;
      weekdayDays++;
    }
  }

  const rate = (esc: number, sessions: number) => (sessions === 0 ? 0 : esc / sessions);
  return {
    weekendSessions,
    weekdaySessions,
    weekendEscRate: rate(weekendEsc, weekendSessions),
    weekdayEscRate: rate(weekdayEsc, weekdaySessions),
    weekendAvg: weekendDays === 0 ? 0 : weekendSessions / weekendDays,
    weekdayAvg: weekdayDays === 0 ? 0 : weekdaySessions / weekdayDays,
  };
}

/** Percent change of the second half of the window vs. the first half. */
function trendDirection(trend: TrendPoint[], key: 'sessions' | 'escalations'): number | null {
  if (trend.length < 4) return null;
  const mid = Math.floor(trend.length / 2);
  const sum = (slice: TrendPoint[]) => slice.reduce((a, p) => a + p[key], 0);
  const first = sum(trend.slice(0, mid));
  const second = sum(trend.slice(mid));
  if (first === 0) return second === 0 ? 0 : null;
  return Math.round(((second - first) / first) * 100);
}

function pct(n: number): number {
  return Math.round(n * 100);
}

// ---------------------------------------------------------------------------
// Prompt + deterministic fallback
// ---------------------------------------------------------------------------

function buildInsightsPrompt(input: AdminInsightsInput): string {
  const wk = splitWeekend(input.trend);
  const sessionTrend = trendDirection(input.trend, 'sessions');
  const escTrend = trendDirection(input.trend, 'escalations');
  const lines: string[] = [];

  lines.push(`Window: last ${input.trend.length} days.`);
  lines.push(
    `Totals: ${input.total} sessions (${input.today} today), ${input.recommendations} recommendations, ` +
      `${input.escalations} escalations, escalation rate ${pct(input.escalationRate)}%.`
  );
  if (sessionTrend !== null) lines.push(`Session volume change (recent half vs earlier half): ${sessionTrend}%.`);
  if (escTrend !== null) lines.push(`Escalation volume change (recent half vs earlier half): ${escTrend}%.`);
  lines.push(
    `Weekend vs weekday: ~${wk.weekendAvg.toFixed(1)} vs ~${wk.weekdayAvg.toFixed(1)} sessions/day; ` +
      `escalation rate ${pct(wk.weekendEscRate)}% vs ${pct(wk.weekdayEscRate)}%.`
  );
  if (input.byCategory.length > 0)
    lines.push(`Categories: ${input.byCategory.map((c) => `${c.label} ${c.count}`).join(', ')}.`);
  if (input.topSymptoms.length > 0)
    lines.push(`Top symptoms: ${input.topSymptoms.map((s) => `${s.label} ${s.count}`).join(', ')}.`);
  if (input.topProducts.length > 0)
    lines.push(`Top recommended products: ${input.topProducts.map((p) => `${p.label} ${p.count}`).join(', ')}.`);
  if (input.topEscalationReasons.length > 0)
    lines.push(`Top escalation triggers: ${input.topEscalationReasons.map((r) => `${r.label} ${r.count}`).join(', ')}.`);
  lines.push(
    `Inventory: ${input.inventory.totalProducts} products; ` +
      `out of stock: ${input.inventory.outOfStock.join(', ') || 'none'}; ` +
      `low stock: ${input.inventory.lowStock.join(', ') || 'none'}.`
  );
  lines.push('');
  lines.push('Write the operational insights now.');
  return lines.join('\n');
}

/** Deterministic insights computed straight from the aggregates (no AI). */
function buildTemplateInsights(input: AdminInsightsInput): string[] {
  const out: string[] = [];

  const topCategory = input.byCategory[0];
  if (topCategory) {
    out.push(`${topCategory.label} is the busiest category with ${topCategory.count} session(s).`);
  }

  const sessionTrend = trendDirection(input.trend, 'sessions');
  if (sessionTrend !== null && Math.abs(sessionTrend) >= 10) {
    out.push(
      `Session volume is ${sessionTrend > 0 ? 'up' : 'down'} ${Math.abs(sessionTrend)}% in the recent half of the window.`
    );
  }

  const topProduct = input.topProducts[0];
  if (topProduct) {
    out.push(`${topProduct.label} is the most recommended product (${topProduct.count} time(s)).`);
  }

  const wk = splitWeekend(input.trend);
  if (wk.weekendEscRate > wk.weekdayEscRate && wk.weekendSessions > 0) {
    out.push(
      `Escalations run higher on weekends (${pct(wk.weekendEscRate)}% vs ${pct(wk.weekdayEscRate)}% on weekdays).`
    );
  }

  if (input.inventory.outOfStock.length > 0) {
    out.push(`Restock needed — out of stock: ${input.inventory.outOfStock.join(', ')}.`);
  } else if (input.inventory.lowStock.length > 0) {
    out.push(`Low stock approaching reorder: ${input.inventory.lowStock.join(', ')}.`);
  }

  out.push(`Overall escalation rate is ${pct(input.escalationRate)}% across ${input.total} session(s).`);

  return out.slice(0, 6);
}

/** Parse the model's bulleted text into a clean list of insight strings. */
function parseInsights(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 6);
}

/** Generate operational insights for the admin dashboard. */
export async function generateAdminInsights(
  raw: AdminInsightsInput
): Promise<AdminInsightsResult> {
  // Normalize so missing optional arrays never crash the prompt/template builders.
  const input: AdminInsightsInput = {
    ...raw,
    byCategory: raw.byCategory ?? [],
    topSymptoms: raw.topSymptoms ?? [],
    topProducts: raw.topProducts ?? [],
    topEscalationReasons: raw.topEscalationReasons ?? [],
    trend: raw.trend ?? [],
    inventory: {
      totalProducts: raw.inventory?.totalProducts ?? 0,
      outOfStock: raw.inventory?.outOfStock ?? [],
      lowStock: raw.inventory?.lowStock ?? [],
    },
  };

  // Nothing to analyze yet — return a single neutral note rather than calling AI.
  if (input.total === 0) {
    return { insights: ['No sessions recorded yet — insights appear once the kiosk is in use.'], source: 'template' };
  }

  const text = await generateText({
    system: INSIGHTS_SYSTEM,
    prompt: buildInsightsPrompt(input),
    maxTokens: 400,
  });

  const parsed = text ? parseInsights(text) : [];

  // Safety Audit gate: operations insights must stay operational — no clinical
  // recommendations, diagnosis, prescribing, or unsupported claims. If any line
  // trips the auditor, fall back to the deterministic heuristics wholesale.
  if (parsed.length > 0) {
    const audit = auditAIText(parsed.join('\n'));
    if (audit.safe) return { insights: parsed, source: 'ai' };
    console.warn('Admin insights failed safety audit:', audit.violations);
  }

  return { insights: buildTemplateInsights(input), source: 'template' };
}

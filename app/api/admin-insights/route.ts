import { AdminInsightsInput, generateAdminInsights } from '@/lib/ai/insights';

/**
 * Admin AI Insights endpoint. Takes aggregate, non-PII operations data from the
 * analytics dashboard and returns short operational insights for staff.
 *
 * The agent analyzes aggregate operations only — it never makes clinical
 * recommendations. With no API key (or on failure) deterministic heuristics are
 * returned, so the dashboard always has insights.
 */
function isValidInput(value: unknown): value is AdminInsightsInput {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.total === 'number' &&
    typeof v.escalationRate === 'number' &&
    Array.isArray(v.trend) &&
    Array.isArray(v.byCategory) &&
    typeof v.inventory === 'object' &&
    v.inventory !== null
  );
}

export async function POST(request: Request): Promise<Response> {
  let input: AdminInsightsInput;
  try {
    const body = await request.json();
    if (!isValidInput(body)) {
      return Response.json({ error: 'Invalid request body' }, { status: 400 });
    }
    input = body;
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = await generateAdminInsights(input);
  return Response.json(result);
}

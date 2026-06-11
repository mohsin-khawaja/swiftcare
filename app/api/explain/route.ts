import { ExplanationContext } from '@/lib/ai/explanation';
import { generatePatientExplanation } from '@/lib/ai/agent';

/**
 * Patient explanation endpoint. The rule-based engine has ALREADY chosen the
 * recommendation; this only asks the AI agent to explain it in plain language.
 * With no API key (or on any failure) the agent returns a deterministic
 * template, so the kiosk always responds.
 */
function isValidContext(value: unknown): value is ExplanationContext {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    (v.outcome === 'safe' || v.outcome === 'escalate') &&
    typeof v.category === 'string' &&
    Array.isArray(v.symptoms) &&
    Array.isArray(v.products)
  );
}

export async function POST(request: Request): Promise<Response> {
  let context: ExplanationContext;
  try {
    const body = await request.json();
    if (!isValidContext(body)) {
      return Response.json({ error: 'Invalid request body' }, { status: 400 });
    }
    context = body;
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = await generatePatientExplanation(context);
  return Response.json(result);
}

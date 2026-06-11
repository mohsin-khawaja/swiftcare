import { ClarificationInput, generateClarification } from '@/lib/ai/clarification';

/**
 * Clarification endpoint. Reviews questionnaire answers before the rule-based
 * engine runs and may return ONE clarifying question. It never recommends or
 * diagnoses. With no API key (or on failure) it returns `{ question: null }`,
 * so the flow proceeds unchanged.
 */
function isValidInput(value: unknown): value is ClarificationInput {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.category === 'string' && Array.isArray(v.answers);
}

export async function POST(request: Request): Promise<Response> {
  let input: ClarificationInput;
  try {
    const body = await request.json();
    if (!isValidInput(body)) {
      return Response.json({ error: 'Invalid request body' }, { status: 400 });
    }
    input = body;
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = await generateClarification(input);
  return Response.json(result);
}

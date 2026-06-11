import { PharmacistSummaryInput, generatePharmacistSummary } from '@/lib/ai/agent';

/**
 * Pharmacist handoff endpoint. Summarizes a completed kiosk session (the
 * engine's outcome, reported symptoms, red-flag triggers, warnings) into a
 * short clinical note plus simplified safety notes for staff review.
 *
 * The AI only restates the engine's decision — it never diagnoses or
 * prescribes. With no API key (or on failure) a deterministic summary is
 * returned, so staff always get a usable handoff.
 */
function isValidInput(value: unknown): value is PharmacistSummaryInput {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    (v.outcome === 'safe' || v.outcome === 'escalate') &&
    typeof v.category === 'string' &&
    Array.isArray(v.symptoms)
  );
}

export async function POST(request: Request): Promise<Response> {
  let input: PharmacistSummaryInput;
  try {
    const body = await request.json();
    if (!isValidInput(body)) {
      return Response.json({ error: 'Invalid request body' }, { status: 400 });
    }
    input = body;
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = await generatePharmacistSummary(input);
  return Response.json(result);
}

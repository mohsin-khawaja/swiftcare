/**
 * Shared types and the deterministic fallback for the AI explanation layer.
 *
 * IMPORTANT: the AI only ever *explains* a recommendation the rule-based engine
 * already made. It never chooses products, diagnoses, or contradicts the engine.
 * This module holds the request/response contract plus a no-AI template so the
 * feature degrades gracefully when the model is unavailable.
 */

export interface ExplanationProduct {
  name: string;
  brand: string;
  activeIngredients: string[];
  uses: string[];
}

export interface ExplanationContext {
  category: string;
  outcome: 'safe' | 'escalate';
  /** Chief-complaint symptoms the patient reported (not a diagnosis). */
  symptoms: string[];
  /** The products the engine already chose (empty for escalation). */
  products: ExplanationProduct[];
  /** Non-diagnostic reason, present on escalation. */
  escalationReason?: string;
  /** BCP-47-ish language code to answer in (e.g. "es", "ar", "zh"). */
  lang?: string;
}

export interface ExplanationResult {
  explanation: string;
  /** Whether the text came from the model or the deterministic fallback. */
  source: 'ai' | 'template';
}

const CATEGORY_PHRASE: Record<string, string> = {
  headache: 'headache',
  'cough-cold': 'cough or cold',
  allergies: 'allergy',
};

function joinHuman(items: string[]): string {
  const cleaned = items.map((s) => s.toLowerCase()).filter(Boolean);
  if (cleaned.length === 0) return '';
  if (cleaned.length === 1) return cleaned[0];
  if (cleaned.length === 2) return `${cleaned[0]} and ${cleaned[1]}`;
  return `${cleaned.slice(0, -1).join(', ')}, and ${cleaned[cleaned.length - 1]}`;
}

/**
 * Deterministic, English explanation used when the model is unavailable. Built
 * only from the engine's own output, so it can never introduce a new claim.
 */
export function buildTemplateExplanation(context: ExplanationContext): string {
  if (context.outcome === 'escalate') {
    return (
      'Based on your answers, we recommend speaking with a pharmacist before choosing a product. ' +
      'They can review your symptoms in person and help you find a safe option.'
    );
  }

  const symptomPhrase = joinHuman(context.symptoms);
  const categoryPhrase = CATEGORY_PHRASE[context.category] ?? 'reported';
  const lead = symptomPhrase
    ? `Based on your reported symptoms of ${symptomPhrase}`
    : `Based on your ${categoryPhrase} symptoms`;

  const product = context.products[0];
  const productPhrase = product
    ? `${product.name} (${product.brand}) is an over-the-counter option that may help`
    : 'the option shown may help';

  return (
    `${lead}, ${productPhrase}. Read the label and follow the dosing instructions, ` +
    'and speak with a pharmacist if your symptoms get worse or do not improve in a few days.'
  );
}

/** Render the engine's decision into the user-turn prompt for the model. */
export function buildUserPrompt(context: ExplanationContext): string {
  const lines: string[] = [];
  lines.push(`Symptom category: ${context.category}`);
  lines.push(`Outcome decided by the rule-based engine: ${context.outcome}`);
  if (context.symptoms.length > 0) {
    lines.push(`Reported symptoms: ${context.symptoms.join(', ')}`);
  }
  if (context.outcome === 'escalate') {
    lines.push(`Reason for pharmacist referral: ${context.escalationReason ?? 'professional review needed'}`);
  } else {
    lines.push('Recommended products (already chosen — do not change them):');
    for (const p of context.products) {
      lines.push(
        `- ${p.name} (${p.brand}); active ingredient(s): ${p.activeIngredients.join(', ') || 'n/a'}; used for: ${p.uses.join(', ') || 'n/a'}`
      );
    }
  }
  if (context.lang && context.lang !== 'en') {
    lines.push(`Write the explanation in this language code: ${context.lang}.`);
  }
  lines.push('');
  lines.push(
    context.outcome === 'escalate'
      ? 'Explain, in 2–3 plain sentences, why speaking with a pharmacist is the safe next step. Do not diagnose.'
      : 'Explain, in 2–3 plain sentences, why this recommendation fits the reported symptoms. Do not choose or add products, and do not diagnose.'
  );
  return lines.join('\n');
}

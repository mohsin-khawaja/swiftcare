import { Recommendation } from '../types/recommendation';
import { ResponseMap } from '../types/user-response';
import { DISCLAIMER } from '../data/rules';
import { checkSafety } from './safety-checker';
import { matchProducts } from './product-matcher';

/**
 * Main entry point for the rule-based recommendation engine.
 *
 * Orchestrates the safety check and product matching, returning either a safe
 * OTC recommendation or a pharmacist-escalation result. The engine never
 * diagnoses — it only applies pharmacist-approved rules.
 */
export function generateRecommendation(
  category: string,
  responses: ResponseMap
): Recommendation {
  const safety = checkSafety(category, responses);

  // 1. Red flags always escalate to a pharmacist — never show products.
  if (!safety.isSafe) {
    return {
      status: 'escalate',
      escalationReason:
        'Based on your answers, your symptoms should be reviewed by a pharmacist before choosing a product.',
      redFlags: safety.redFlags,
      disclaimer: DISCLAIMER,
    };
  }

  // 2. Safe path — find suitable, in-stock products.
  const products = matchProducts(category, responses);

  // 3. If nothing matches (e.g. ruled out by contraindications), escalate too.
  if (products.length === 0) {
    return {
      status: 'escalate',
      escalationReason:
        'We could not find a suitable over-the-counter product for your answers. A pharmacist can help you find the right option.',
      redFlags: safety.redFlags,
      disclaimer: DISCLAIMER,
    };
  }

  // 4. Build patient-facing safety notes.
  const safetyNotes = [
    'Read the full label and follow the dosing instructions before use.',
    'If your symptoms get worse or do not improve in a few days, see a pharmacist or doctor.',
    ...safety.warnings,
  ];

  return {
    status: 'safe',
    products,
    safetyNotes,
    disclaimer: DISCLAIMER,
  };
}

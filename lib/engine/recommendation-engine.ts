import { Product } from '../types/product';
import { Recommendation } from '../types/recommendation';
import { ResponseMap } from '../types/user-response';
import { MOCK_PRODUCTS } from '../data/products';
import { DISCLAIMER } from '../data/rules';
import { checkSafety } from './safety-checker';
import { matchInventory } from './product-matcher';

/**
 * Main entry point for the rule-based, inventory-aware recommendation engine.
 *
 * Orchestrates the safety check and product matching, returning either a safe
 * OTC recommendation or a pharmacist-escalation result. The engine never
 * diagnoses — it only applies pharmacist-approved rules — and only ever
 * recommends products that are actually in stock.
 *
 * Pass the live inventory (e.g. from `loadInventory()`) as `products` so admin
 * stock changes are reflected; defaults to the static catalog for tests.
 */
export function generateRecommendation(
  category: string,
  responses: ResponseMap,
  products: Product[] = MOCK_PRODUCTS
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

  // 2. Safe path — find suitable products and split by live stock.
  const { recommended, unavailable } = matchInventory(category, responses, products);

  // 3. No in-stock options — escalate, distinguishing "out of stock" from
  //    "nothing suitable" so the pharmacist message is accurate.
  if (recommended.length === 0) {
    return {
      status: 'escalate',
      escalationReason:
        unavailable.length > 0
          ? 'The products that match your symptoms are currently out of stock. A pharmacist can help you find an alternative or order it for you.'
          : 'We could not find a suitable over-the-counter product for your answers. A pharmacist can help you find the right option.',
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
    products: recommended,
    safetyNotes,
    ...(unavailable.length > 0
      ? {
          unavailableMatches: unavailable.map((p) => ({ name: p.name, brand: p.brand })),
        }
      : {}),
    disclaimer: DISCLAIMER,
  };
}

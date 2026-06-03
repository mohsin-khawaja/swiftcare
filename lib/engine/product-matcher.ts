import { Product } from '../types/product';
import { Answer, ResponseMap } from '../types/user-response';
import { MOCK_PRODUCTS } from '../data/products';
import {
  CONTRAINDICATION_MAP,
  MAX_RECOMMENDATIONS,
  SYMPTOM_QUESTION_IDS,
} from '../data/rules';
import { extractAge } from './safety-checker';

/** Normalize any stored answer into a lowercase string array. */
function toAnswerList(answer: Answer | undefined): string[] {
  if (answer === undefined) return [];
  if (Array.isArray(answer)) return answer.map((a) => String(a).toLowerCase());
  return [String(answer).toLowerCase()];
}

/** Collect contraindication keywords the patient's answers rule out. */
function blockedContraindications(responses: ResponseMap): string[] {
  const blocked: string[] = [];
  for (const [questionId, keywords] of Object.entries(CONTRAINDICATION_MAP)) {
    if (toAnswerList(responses[questionId]).includes('yes')) {
      blocked.push(...keywords);
    }
  }
  return blocked;
}

/** Gather the reported symptoms (for relevance ranking). */
function reportedSymptoms(responses: ResponseMap): string[] {
  const symptoms: string[] = [];
  for (const id of SYMPTOM_QUESTION_IDS) {
    symptoms.push(...toAnswerList(responses[id]));
  }
  return symptoms.filter((s) => s !== 'none of the above');
}

/** Score a product by how many reported symptoms its `uses` cover. */
function relevanceScore(product: Product, symptoms: string[]): number {
  if (symptoms.length === 0) return 0;
  const uses = product.uses.map((u) => u.toLowerCase());
  return symptoms.reduce((score, symptom) => {
    const hit = uses.some((use) => use.includes(symptom) || symptom.includes(use));
    return hit ? score + 1 : score;
  }, 0);
}

/**
 * Filter and rank products suitable for the patient.
 *
 * Filters by category, age restrictions, contraindications and stock; then
 * ranks by symptom relevance (and price as a tie-breaker). Assumes the safety
 * check already passed — this never overrides a red flag.
 */
export function matchProducts(
  category: string,
  responses: ResponseMap,
  products: Product[] = MOCK_PRODUCTS
): Product[] {
  const age = extractAge(responses);
  const blocked = blockedContraindications(responses);
  const symptoms = reportedSymptoms(responses);

  const eligible = products.filter((product) => {
    if (product.category !== category) return false;
    if (!product.inStock || product.stockLevel <= 0) return false;

    // Age restrictions.
    if (age !== undefined) {
      if (age < product.ageRestrictions.minimumAge) return false;
      if (
        product.ageRestrictions.maximumAge !== undefined &&
        age > product.ageRestrictions.maximumAge
      ) {
        return false;
      }
    }

    // Contraindications the patient reported.
    const contraindications = product.contraindications.map((c) => c.toLowerCase());
    const hasConflict = blocked.some((keyword) =>
      contraindications.some((c) => c.includes(keyword))
    );
    if (hasConflict) return false;

    return true;
  });

  return eligible
    .sort((a, b) => {
      const scoreDiff = relevanceScore(b, symptoms) - relevanceScore(a, symptoms);
      if (scoreDiff !== 0) return scoreDiff;
      return a.price - b.price;
    })
    .slice(0, MAX_RECOMMENDATIONS);
}

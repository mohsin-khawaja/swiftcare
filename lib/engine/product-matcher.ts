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

/** A product is available only when it is flagged in stock with units on hand. */
export function isAvailable(product: Product): boolean {
  return product.inStock && product.stockLevel > 0;
}

/**
 * Products that are clinically suitable for the patient — filtered by category,
 * age restrictions and reported contraindications, then ranked by symptom
 * relevance. Stock is intentionally NOT considered here so callers can tell the
 * difference between "not suitable" and "suitable but out of stock".
 */
function clinicallyEligible(
  category: string,
  responses: ResponseMap,
  products: Product[]
): Product[] {
  const age = extractAge(responses);
  const blocked = blockedContraindications(responses);
  const symptoms = reportedSymptoms(responses);

  return products
    .filter((product) => {
      if (product.category !== category) return false;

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
    })
    .sort((a, b) => {
      const scoreDiff = relevanceScore(b, symptoms) - relevanceScore(a, symptoms);
      if (scoreDiff !== 0) return scoreDiff;
      if (a.price !== b.price) return a.price - b.price;
      // Tie-break toward better-stocked items to reduce future stockouts.
      return b.stockLevel - a.stockLevel;
    });
}

export interface InventoryMatch {
  /** In-stock products to recommend, best first. */
  recommended: Product[];
  /** Clinically suitable products that are currently out of stock. */
  unavailable: Product[];
}

/**
 * Inventory-aware matching. Ranks clinically suitable products, then splits them
 * by live stock: in-stock items become recommendations, while suitable-but-out-
 * of-stock items are returned separately so the UI can offer in-stock
 * alternatives instead of dead-ending on an unavailable product.
 */
export function matchInventory(
  category: string,
  responses: ResponseMap,
  products: Product[] = MOCK_PRODUCTS
): InventoryMatch {
  const eligible = clinicallyEligible(category, responses, products);
  return {
    recommended: eligible.filter(isAvailable).slice(0, MAX_RECOMMENDATIONS),
    unavailable: eligible.filter((p) => !isAvailable(p)).slice(0, 3),
  };
}

/**
 * Back-compat helper: the in-stock recommendations only. Prefer
 * {@link matchInventory} when you also need out-of-stock alternatives.
 */
export function matchProducts(
  category: string,
  responses: ResponseMap,
  products: Product[] = MOCK_PRODUCTS
): Product[] {
  return matchInventory(category, responses, products).recommended;
}

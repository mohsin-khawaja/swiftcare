import { Recommendation } from './types/recommendation';

/**
 * Lightweight session bridge between the questionnaire and the results /
 * escalation pages. Uses sessionStorage so the data clears when the kiosk
 * browser tab closes (a fuller React Context lands in Phase 4).
 */
const RECOMMENDATION_KEY = 'swiftcare_recommendation';
const CATEGORY_KEY = 'swiftcare_category';

export interface StoredSession {
  category: string;
  recommendation: Recommendation;
}

export function saveRecommendation(category: string, recommendation: Recommendation): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(CATEGORY_KEY, category);
  sessionStorage.setItem(RECOMMENDATION_KEY, JSON.stringify(recommendation));
}

export function loadRecommendation(): StoredSession | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(RECOMMENDATION_KEY);
  const category = sessionStorage.getItem(CATEGORY_KEY);
  if (!raw || !category) return null;
  try {
    return { category, recommendation: JSON.parse(raw) as Recommendation };
  } catch {
    return null;
  }
}

export function clearRecommendation(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(RECOMMENDATION_KEY);
  sessionStorage.removeItem(CATEGORY_KEY);
}

import { Recommendation } from './types/recommendation';

/**
 * Lightweight session bridge between the questionnaire and the results /
 * escalation pages. Uses sessionStorage so the data clears when the kiosk
 * browser tab closes.
 */
const RECOMMENDATION_KEY = 'swiftcare_recommendation';
const CATEGORY_KEY = 'swiftcare_category';
const SYMPTOMS_KEY = 'swiftcare_symptoms';

export interface StoredSession {
  category: string;
  recommendation: Recommendation;
  /** Reported chief-complaint symptoms, used to give the AI layer context. */
  symptoms: string[];
}

export function saveRecommendation(
  category: string,
  recommendation: Recommendation,
  symptoms: string[] = []
): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(CATEGORY_KEY, category);
  sessionStorage.setItem(RECOMMENDATION_KEY, JSON.stringify(recommendation));
  sessionStorage.setItem(SYMPTOMS_KEY, JSON.stringify(symptoms));
}

export function loadRecommendation(): StoredSession | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(RECOMMENDATION_KEY);
  const category = sessionStorage.getItem(CATEGORY_KEY);
  if (!raw || !category) return null;
  try {
    const symptomsRaw = sessionStorage.getItem(SYMPTOMS_KEY);
    const symptoms = symptomsRaw ? (JSON.parse(symptomsRaw) as string[]) : [];
    return {
      category,
      recommendation: JSON.parse(raw) as Recommendation,
      symptoms: Array.isArray(symptoms) ? symptoms : [],
    };
  } catch {
    return null;
  }
}

export function clearRecommendation(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(RECOMMENDATION_KEY);
  sessionStorage.removeItem(CATEGORY_KEY);
  sessionStorage.removeItem(SYMPTOMS_KEY);
}

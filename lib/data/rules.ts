/**
 * Pharmacist-approved safety rules for the recommendation engine.
 *
 * These rules are intentionally conservative: the kiosk should never diagnose
 * or prescribe. When any red flag is present we escalate to a pharmacist
 * rather than recommending a product.
 */

/** Minimum age the kiosk will self-serve. Below this we always escalate. */
export const MINIMUM_SELF_SERVE_AGE = 12;

/**
 * Age at/above which we add a caution note (but do NOT hard-block). Older
 * adults are more sensitive to many OTC ingredients.
 */
export const SENIOR_CAUTION_AGE = 65;

/** Question IDs that capture the patient's age across all questionnaires. */
export const AGE_QUESTION_IDS = ['h1', 'c1', 'a1'];

/** Question IDs that ask about pregnancy / breastfeeding. */
export const PREGNANCY_QUESTION_IDS = ['h2', 'c2', 'a2'];

/**
 * Maps a yes/no health-history question to the product contraindication
 * keywords it rules out. If the patient answers "yes", any product whose
 * `contraindications` mention one of these keywords is filtered out.
 */
export const CONTRAINDICATION_MAP: Record<string, string[]> = {
  h6: ['liver', 'kidney'], // liver or kidney problems
  c6: ['asthma', 'breathing', 'lung'], // asthma / chronic lung conditions
  c7: ['high blood pressure', 'heart'], // high blood pressure / heart disease
  a7: ['glaucoma', 'prostate'], // glaucoma / enlarged prostate
};

/**
 * Question IDs whose multiple-choice answers describe the patient's symptoms.
 * Used to rank products by how well their `uses` overlap the reported symptoms.
 */
export const SYMPTOM_QUESTION_IDS = ['c3', 'a3'];

/**
 * Human-readable, NON-diagnostic labels for red flags, keyed by question ID.
 * Used as a fallback when a more specific answer-level label is not available.
 * These describe *why* we are escalating without telling the patient what
 * condition they may have.
 */
export const RED_FLAG_LABELS: Record<string, string> = {
  h2: 'Pregnancy or breastfeeding',
  h3: 'Severe headache reported',
  h4: 'Warning symptoms reported',
  h5: 'Symptoms lasting longer than expected',
  c2: 'Pregnancy or breastfeeding',
  c4: 'Serious symptoms reported',
  c5: 'Symptoms lasting longer than expected',
  a2: 'Pregnancy or breastfeeding',
  a4: 'Severe symptoms reported',
  a5: 'Symptoms lasting longer than expected',
};

/**
 * Answer-level red-flag labels, keyed by the (lowercased) answer text. A single
 * question can group several distinct red flags (e.g. high fever vs. chest
 * pain), so we prefer the specific matched answer's label over the question's
 * generic label — giving the patient and pharmacist an accurate, non-diagnostic
 * reason for the referral.
 */
export const RED_FLAG_ANSWER_LABELS: Record<string, string> = {
  'fever over 101°f': 'High fever reported',
  'high fever (over 102°f)': 'High fever reported',
  'chest pain': 'Chest pain reported',
  'difficulty breathing': 'Difficulty breathing reported',
  wheezing: 'Wheezing reported',
  'blood in cough or mucus': 'Blood in cough or mucus reported',
  'rapid heart rate': 'Rapid heart rate reported',
  'stiff neck': 'Stiff neck reported',
  'vision changes': 'Vision changes reported',
  confusion: 'Confusion reported',
  'swelling of face or throat': 'Swelling of face or throat reported',
  'hives all over body': 'Widespread hives reported',
  dizziness: 'Dizziness reported',
};

/** Maximum number of products to surface on the results page. */
export const MAX_RECOMMENDATIONS = 4;

/** Disclaimer shown on every recommendation and escalation. */
export const DISCLAIMER =
  'This tool provides general information only and does not diagnose, treat, or ' +
  'prescribe. Always consult a pharmacist or healthcare provider for medical advice.';

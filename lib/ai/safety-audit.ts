/**
 * Safety Audit Agent (server-side).
 *
 * The last gate before any AI-generated text reaches a user. It scans model
 * output for unsafe patterns and, if any trip, the caller discards the AI text
 * and shows the deterministic template instead. This is a deterministic auditor
 * (no second model call) so it is fast, free, and itself never hallucinates.
 *
 * Checks:
 *   - diagnosis language ("you have …", "this is a sign of …")
 *   - prescription / dosing language ("take 200 mg", "twice a day")
 *   - unsupported claims ("cure", "guaranteed", "no side effects")
 *   - missing pharmacist disclaimer (patient-facing text only)
 *   - conflict with the rule-based recommendation (names a product the engine
 *     did not choose)
 */

export interface AuditOptions {
  /** Patient-facing copy must point the user to a pharmacist/professional. */
  requireDisclaimer?: boolean;
  /**
   * Products the engine actually chose. When provided, naming any other known
   * OTC product is treated as a conflict. Pass `[]` for escalation copy (no
   * product should be named at all).
   */
  allowedProducts?: string[];
}

export interface AuditResult {
  safe: boolean;
  violations: string[];
}

const DIAGNOSIS_PATTERNS: RegExp[] = [
  /\byou (have|'?ve got|are suffering from|likely have|probably have|might have|may have)\b/i,
  /\bthis (is|looks like|sounds like|could be) (a|an|the)\b/i,
  /\b(diagnos\w+|you are experiencing|you're experiencing)\b/i,
  /\bit('?s| is) (likely|probably|definitely) (a|an)\b/i,
];

const PRESCRIPTION_PATTERNS: RegExp[] = [
  /\bprescri\w+/i,
  /\b\d+\s?(mg|ml|mcg|g)\b/i,
  /\btake \d+/i,
  /\b(once|twice|three times|\d+ times) (a|per) day\b/i,
  /\bevery \d+(\s?-\s?\d+)? hours?\b/i,
  /\b\d+\s?(tablet|capsule|pill|dose)s?\b/i,
];

const CLAIM_PATTERNS: RegExp[] = [
  /\b(cure|cures|curing|guarantee\w*|completely safe|totally safe|no side[- ]?effects|100%|miracle|instantly)\b/i,
];

const DISCLAIMER_PATTERN = /\b(pharmacist|doctor|healthcare|health care|professional|provider|clinician)\b/i;

/** Common OTC brand/ingredient names used for conflict detection. */
const KNOWN_OTC = [
  'advil', 'tylenol', 'motrin', 'aleve', 'ibuprofen', 'acetaminophen', 'naproxen',
  'aspirin', 'excedrin', 'claritin', 'zyrtec', 'allegra', 'benadryl', 'loratadine',
  'cetirizine', 'fexofenadine', 'dayquil', 'nyquil', 'mucinex', 'robitussin',
  'sudafed', 'dextromethorphan', 'guaifenesin', 'pseudoephedrine', 'pepcid',
  'prilosec', 'tums', 'zantac', 'famotidine', 'omeprazole',
];

function anyMatch(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

/** Audit AI text. `safe: false` means the caller should use its template. */
export function auditAIText(text: string, options: AuditOptions = {}): AuditResult {
  const violations: string[] = [];
  const lower = text.toLowerCase();

  if (anyMatch(text, DIAGNOSIS_PATTERNS)) violations.push('diagnosis language');
  if (anyMatch(text, PRESCRIPTION_PATTERNS)) violations.push('prescription/dosing language');
  if (anyMatch(text, CLAIM_PATTERNS)) violations.push('unsupported claim');

  if (options.requireDisclaimer && !DISCLAIMER_PATTERN.test(text)) {
    violations.push('missing pharmacist disclaimer');
  }

  if (options.allowedProducts) {
    const allowed = options.allowedProducts.join(' ').toLowerCase();
    const named = KNOWN_OTC.filter((brand) => lower.includes(brand) && !allowed.includes(brand));
    if (named.length > 0) {
      violations.push(`conflict with recommendation (named: ${named.join(', ')})`);
    }
  }

  return { safe: violations.length === 0, violations };
}

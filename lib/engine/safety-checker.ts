import { Answer, ResponseMap } from '../types/user-response';
import { getQuestionsByCategory } from '../data/questions';
import {
  AGE_QUESTION_IDS,
  MINIMUM_SELF_SERVE_AGE,
  RED_FLAG_ANSWER_LABELS,
  RED_FLAG_LABELS,
  SENIOR_CAUTION_AGE,
} from '../data/rules';

export interface SafetyCheckResult {
  /** True only when no red flags were found. */
  isSafe: boolean;
  /** Reasons the patient must be escalated to a pharmacist (non-diagnostic). */
  redFlags: string[];
  /** Soft cautions that do not block a recommendation. */
  warnings: string[];
}

/** Normalize any stored answer into a lowercase string array for comparison. */
function toAnswerList(answer: Answer | undefined): string[] {
  if (answer === undefined) return [];
  if (Array.isArray(answer)) return answer.map((a) => String(a).toLowerCase());
  return [String(answer).toLowerCase()];
}

/** Extract the patient's age from the responses, or undefined if not answered. */
export function extractAge(responses: ResponseMap): number | undefined {
  for (const id of AGE_QUESTION_IDS) {
    const value = responses[id];
    if (value === undefined) continue;
    const age = typeof value === 'number' ? value : parseInt(String(value), 10);
    if (!Number.isNaN(age)) return age;
  }
  return undefined;
}

/**
 * Run the rule-based safety check for a completed questionnaire.
 *
 * The check is conservative by design — any matched red flag results in
 * escalation to a pharmacist instead of an OTC recommendation.
 */
export function checkSafety(
  category: string,
  responses: ResponseMap
): SafetyCheckResult {
  const redFlags: string[] = [];
  const warnings: string[] = [];

  // 1. Age checks.
  const age = extractAge(responses);
  if (age !== undefined) {
    if (age < MINIMUM_SELF_SERVE_AGE) {
      redFlags.push('Patient is under 12 years old');
    } else if (age >= SENIOR_CAUTION_AGE) {
      warnings.push(
        'Older adults can be more sensitive to OTC medicines — confirm the dose with a pharmacist.'
      );
    }
  }

  // 2. Question-driven red flags (severity, duration, pregnancy, warning signs).
  //    A single question can group several distinct red flags, so we report a
  //    reason per matched answer — preferring the specific answer label and
  //    falling back to the question's generic label.
  const questions = getQuestionsByCategory(category);
  for (const question of questions) {
    if (!question.isRedFlag || !question.redFlagAnswers) continue;

    const given = toAnswerList(responses[question.id]);
    const triggers = question.redFlagAnswers.map((a) => a.toLowerCase());
    const matchedAnswers = given.filter((g) => triggers.includes(g));

    for (const answer of matchedAnswers) {
      const label =
        RED_FLAG_ANSWER_LABELS[answer] ??
        RED_FLAG_LABELS[question.id] ??
        'Symptoms require professional evaluation';
      if (!redFlags.includes(label)) redFlags.push(label);
    }
  }

  // 3. Taking other medications is a soft caution (interaction risk).
  const otherMedsId = questions.find((q) =>
    q.text.toLowerCase().includes('other medications')
  )?.id;
  if (otherMedsId && toAnswerList(responses[otherMedsId]).includes('yes')) {
    warnings.push(
      'You reported taking other medications — ask a pharmacist to check for interactions.'
    );
  }

  return {
    isSafe: redFlags.length === 0,
    redFlags,
    warnings,
  };
}

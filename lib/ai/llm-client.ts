/**
 * LLM client abstraction for SwiftCare's AI layer.
 *
 * Every AI feature (patient explanation, pharmacist summary, …) goes through
 * this one module so model choice, the API-key check, prompt caching, and
 * error handling live in a single place.
 *
 * Contract: `generateText` returns the model's text, or `null` when the model
 * is unavailable (no key) or the call fails. Callers MUST supply their own
 * deterministic fallback — the AI never blocks the kiosk.
 *
 * The AI here is an *explainer*, never a decision-maker: it explains and
 * summarizes decisions the rule-based engine has already made.
 */
import Anthropic from '@anthropic-ai/sdk';

/**
 * Model id. Defaults to Haiku 4.5 — fast and inexpensive for short, bounded
 * output. Override per-deployment with SWIFTCARE_AI_MODEL (e.g.
 * `claude-sonnet-4-6` for higher quality).
 */
export const AI_MODEL = process.env.SWIFTCARE_AI_MODEL || 'claude-haiku-4-5';

/** True when an API key is configured. UI can use this to set expectations. */
export function isAIConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export interface GenerateOptions {
  /** Frozen guardrail prompt. Cached so repeated calls reuse the prefix. */
  system: string;
  /** The user-turn content describing the engine's decision. */
  prompt: string;
  /** Output cap. Keep small — these are short explanations. */
  maxTokens?: number;
}

/**
 * Run a single bounded completion. Returns trimmed text, or `null` if AI is
 * not configured or the request fails (rate limit, network, auth, empty/refused
 * output). Never throws.
 */
export async function generateText({
  system,
  prompt,
  maxTokens = 300,
}: GenerateOptions): Promise<string | null> {
  if (!isAIConfigured()) return null;

  try {
    const client = new Anthropic();
    const message = await client.messages.create({
      model: AI_MODEL,
      max_tokens: maxTokens,
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('')
      .trim();

    return text || null;
  } catch (error) {
    // Any failure degrades to the caller's deterministic fallback.
    console.error('LLM call failed, falling back to template:', error);
    return null;
  }
}

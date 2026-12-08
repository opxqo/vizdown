import { buildVizdownSystemPrompt, type VizdownPromptOptions } from "@vizdown/spec";

export const VIZDOWN_EDITORIAL_SKILL_NAME = "vizdown-editorial";
export const VIZDOWN_SKILL_RELATIVE_PATH = "vizdown-editorial/SKILL.md";

/**
 * Returns the lean Vizdown editorial system prompt ready to inject into
 * DeepSeek, pi, OpenRouter, Ollama, or any OpenAI-compatible AI harness.
 */
export function getVizdownEditorialPrompt(options?: VizdownPromptOptions): string {
  return buildVizdownSystemPrompt(options);
}

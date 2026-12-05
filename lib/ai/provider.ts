import "server-only";

import OpenAI from "openai";

/**
 * One adapter covers both providers: Groq is OpenAI-compatible
 * (Architecture.md §9–11). Switching = change AI_PROVIDER in .env.local,
 * no code change and no new client-side bundle (Rules.md R1/R15).
 */

export type AIConfig = {
  provider: "openai" | "groq";
  model: string;
  apiKey: string;
  baseURL?: string;
};

/** Model defaults — configuration, not code, per Architecture.md §9. */
const DEFAULT_MODELS: Record<AIConfig["provider"], string> = {
  openai: "gpt-4o-mini",
  groq: "llama-3.3-70b-versatile",
};

export function getAIConfig(): AIConfig {
  const raw = (process.env.AI_PROVIDER ?? "openai").trim().toLowerCase();
  if (raw !== "openai" && raw !== "groq") {
    throw new Error(
      `AI_PROVIDER must be "openai" or "groq" (got "${raw}"). Set it in .env.local.`,
    );
  }

  const provider = raw;
  // Trim so stray spaces/newlines pasted into hosting env settings don't
  // turn a valid key into a "401 Invalid API Key" from the provider.
  const apiKey = (
    provider === "openai"
      ? process.env.OPENAI_API_KEY
      : process.env.GROQ_API_KEY
  )?.trim();

  if (!apiKey) {
    throw new Error(
      `Missing ${provider === "openai" ? "OPENAI_API_KEY" : "GROQ_API_KEY"}. ` +
        `Set it in .env.local (server-only — never NEXT_PUBLIC_*).`,
    );
  }

  return {
    provider,
    model: process.env.AI_MODEL?.trim() || DEFAULT_MODELS[provider],
    apiKey,
    baseURL:
      provider === "groq" ? "https://api.groq.com/openai/v1" : undefined,
  };
}

export function createAIClient(config: AIConfig): OpenAI {
  return new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
    timeout: 20_000,
    maxRetries: 1,
  });
}

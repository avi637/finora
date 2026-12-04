import { z } from "zod";

/**
 * Chat request limits (Rules.md §15: cap request size/cost).
 * Only the last N messages are sent to the provider; the client keeps the
 * full visible thread locally.
 */
export const MAX_MESSAGE_LENGTH = 1_000;
export const MAX_HISTORY_MESSAGES = 8;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
});

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(MAX_HISTORY_MESSAGES),
});

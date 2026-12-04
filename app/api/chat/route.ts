import { NextResponse } from "next/server";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/ai/prompts";
import { createAIClient, getAIConfig } from "@/lib/ai/provider";
import { buildFinancialSummary } from "@/lib/ai/summary";
import { getCurrentUser } from "@/lib/supabase/queries";
import {
  chatRequestSchema,
  MAX_HISTORY_MESSAGES,
} from "@/lib/validators/chat";

/**
 * Simple in-memory rate guard per user id (Rules.md §15). Resets hourly;
 * intentionally not shared across server instances in this MVP.
 */
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT = 30;
const requestsByUser = new Map<string, { count: number; resetAt: number }>();

function rateLimited(userId: string): boolean {
  const now = Date.now();
  const entry = requestsByUser.get(userId);
  if (!entry || now >= entry.resetAt) {
    requestsByUser.set(userId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

/** The only Route Handler in the app (Architecture.md §4). Non-streaming JSON. */
export async function POST(request: Request) {
  // 1. Verify session first — 401 for everyone else (Rules.md §13/§15).
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  if (rateLimited(user.id)) {
    return NextResponse.json(
      { error: "You've asked a lot of questions — try again in a little while." },
      { status: 429 },
    );
  }

  // 2. Validate input — 400 on bad payload (Rules.md §10).
  const raw = await request.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Send a short message to get started." },
      { status: 400 },
    );
  }

  // Configuration errors are operational (missing key) → 502, never leak the key.
  let config;
  try {
    config = getAIConfig();
  } catch (error) {
    console.error("[chat] provider config error:", error);
    return NextResponse.json(
      { error: "The advisor isn't configured yet. Ask the administrator to check the AI settings." },
      { status: 502 },
    );
  }

  try {
    // 3. Grounded summary from the DAL — only aggregates, current user only.
    const summary = await buildFinancialSummary();
    const history = parsed.data.messages
      .slice(-MAX_HISTORY_MESSAGES)
      .map((m) => `${m.role === "user" ? "User" : "Advisor"}: ${m.content}`)
      .join("\n");

    const client = createAIClient(config);
    const completion = await client.chat.completions.create({
      model: config.model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserMessage(summary, history) },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "The advisor returned an empty response. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    // Unexpected/provider failures: log with context, show a friendly message.
    console.error("[chat] request failed:", error);
    return NextResponse.json(
      { error: "Couldn't reach the advisor right now. Try again in a moment." },
      { status: 502 },
    );
  }
}

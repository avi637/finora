"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquareText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/shared/error-banner";
import { ChatComposer } from "@/components/advisor/chat-composer";
import { MessageBubble } from "@/components/advisor/message-bubble";
import { PageHeader } from "@/components/layout/page-header";
import type { ChatMessage } from "@/lib/types";
import {
  MAX_HISTORY_MESSAGES,
  MAX_MESSAGE_LENGTH,
} from "@/lib/validators/chat";

const SUGGESTIONS = [
  "How am I doing this month?",
  "Where can I cut back?",
  "Am I on track with my budget?",
  "How much could I save by next month?",
];

export default function AdvisorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    if (text.length > MAX_MESSAGE_LENGTH) {
      setError(`Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
      return;
    }

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: `local-user-${Date.now()}`,
      role: "user",
      content: text,
      created_at: now,
    };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput(""); // clear on send; restored below if the request fails
    setError(null);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history.slice(-MAX_HISTORY_MESSAGES).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "The advisor couldn't answer right now. Try again.";
        throw new Error(message);
      }
      if (
        !payload ||
        typeof payload !== "object" ||
        !("reply" in payload) ||
        typeof (payload as { reply: unknown }).reply !== "string"
      ) {
        throw new Error("The advisor returned an unexpected response.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `local-assistant-${Date.now()}`,
          role: "assistant",
          content: (payload as { reply: string }).reply,
          created_at: new Date().toISOString(),
        },
      ]);
    } catch (caught) {
      if (controller.signal.aborted) {
        setMessages((prev) => prev.slice(0, -1)); // remove unsent user message
        setInput(text); // keep the draft when the user stops generation
        return;
      }
      // Preserve the typed message so a failure never loses the question (§15).
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
      setError(
        caught instanceof Error ? caught.message : "Couldn't reach the advisor.",
      );
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] flex-col gap-4 lg:h-[calc(100dvh-6rem)]">
      <PageHeader
        title="AI Advisor"
        description="Ask questions in plain language — answers use your data."
      />

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-card p-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="m-auto flex max-w-sm flex-col items-center gap-3 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-tint text-primary">
              <Sparkles className="size-5" />
            </span>
            <p className="text-sm font-medium text-ink">
              Ask anything about your money
            </p>
            <p className="text-sm text-ink-muted">
              I read this month’s summary so my answers use your real numbers.
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {busy ? (
              <div className="flex items-center gap-2 text-sm text-ink-muted">
                <MessageSquareText aria-hidden="true" className="size-4" />
                Thinking…
              </div>
            ) : null}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {messages.length === 0 ? (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <Button
              key={suggestion}
              variant="outline"
              size="sm"
              onClick={() => setInput(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      ) : null}

      <ChatComposer
        value={input}
        onChange={setInput}
        onSubmit={send}
        busy={busy}
        onStop={stop}
      />
      <p className="text-center text-xs text-ink-muted">
        Finora’s advisor can make mistakes — check important numbers.
      </p>
    </div>
  );
}

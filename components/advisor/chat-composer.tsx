"use client";

import { type FormEvent, useRef } from "react";
import { SendHorizonal, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { MAX_MESSAGE_LENGTH as MAX_LENGTH } from "@/lib/validators/chat";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  busy: boolean;
  onStop: () => void;
}

/** Message input: Enter sends, Shift+Enter is a newline (Design.md §9). */
export function ChatComposer({
  value,
  onChange,
  onSubmit,
  busy,
  onStop,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!busy) onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <Textarea
        ref={textareaRef}
        aria-label="Message the AI advisor"
        placeholder="Ask about your spending, budget, or savings…"
        className="max-h-32 min-h-11 flex-1 resize-none"
        maxLength={MAX_LENGTH}
        rows={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (!busy && value.trim()) onSubmit();
          }
        }}
      />
      {busy ? (
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onStop}
          aria-label="Stop generating"
        >
          <Square className="fill-current" />
        </Button>
      ) : (
        <Button
          type="submit"
          size="icon"
          disabled={!value.trim()}
          aria-label="Send message"
        >
          <SendHorizonal />
        </Button>
      )}
    </form>
  );
}

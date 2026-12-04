import { Bot, User } from "lucide-react";
import { cn } from "cn";
import type { ChatMessage } from "@/lib/types";

/**
 * Renders assistant text with **bold** and blank-line paragraph breaks —
 * the model is prompted to stay to plain text + bold (Architecture §11),
 * so no markdown parser is needed.
 */
export function renderMessageText(content: string): React.ReactNode[] {
  return content.split("\n\n").map((paragraph, pIndex) => (
    <p key={pIndex} className={cn(pIndex > 0 && "mt-3")}>
      {paragraph.split(/(\*\*[^*]+\*\*)/g).map((segment, sIndex) => {
        const match = segment.match(/^\*\*([^*]+)\*\*$/);
        if (match) {
          return (
            <strong key={sIndex} className="font-semibold">
              {match[1]}
            </strong>
          );
        }
        return <span key={sIndex}>{segment}</span>;
      })}
    </p>
  ));
}

interface MessageBubbleProps {
  message: ChatMessage;
}

/** User right-aligned on primary tint; advisor left-aligned on surface (Design.md §9). */
export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex w-full items-start gap-2.5",
        isUser && "flex-row-reverse",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 flex size-7 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-primary-tint text-primary"
            : "bg-surface-muted text-ink-muted",
        )}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>

      <div
        className={cn(
          "max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%]",
          isUser
            ? "bg-primary-tint text-ink"
            : "border border-border bg-card text-ink",
        )}
      >
        {renderMessageText(message.content)}
      </div>
    </div>
  );
}

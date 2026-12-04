import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "cn";

interface ErrorBannerProps {
  /** Plain-language message: what happened and what to do (Design.md §10). */
  message: string;
  /** Optional retry or recovery control. */
  action?: ReactNode;
  className?: string;
}

/** Visible, non-blocking error notice. Always announced to screen readers. */
export function ErrorBanner({ message, action, className }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger-tint px-3.5 py-3 text-sm",
        className,
      )}
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
      <p className="flex-1 text-ink">{message}</p>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

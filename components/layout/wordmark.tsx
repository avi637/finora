import { cn } from "cn";

/** Finora logomark + wordmark — used in the sidebar, mobile bar, and auth pages. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-md bg-primary-hover text-xl font-semibold text-primary-foreground"
      >
        F
      </span>
      <span className="text-3xl font-semibold tracking-tight text-ink">
        Finora
      </span>
    </span>
  );
}

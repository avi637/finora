"use client";

import { cn } from "cn";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";

/** Budget states from Design.md §5: ≥80% amber, over budget red. */
export function budgetTone(pct: number): "on-track" | "warning" | "over" {
  if (pct >= 100) return "over";
  if (pct >= 80) return "warning";
  return "on-track";
}

interface BudgetMeterProps {
  spent: number;
  budget: number;
  className?: string;
}

/** Progress bar + percentage + remaining text — never color alone (Design.md §5). */
export function BudgetMeter({ spent, budget, className }: BudgetMeterProps) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const tone = budgetTone(pct);
  const remaining = budget - spent;

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <Progress
        value={Math.min(pct, 100)}
        aria-label={`${Math.round(pct)}% of budget used`}
        className={cn(
          "h-2",
          tone === "warning" &&
            "[&_[data-slot=progress-indicator]]:bg-warning",
          tone === "over" && "[&_[data-slot=progress-indicator]]:bg-danger",
        )}
      />
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="tabular-nums text-ink-muted">
          {Math.round(pct)}% used
        </span>
        <span
          className={cn(
            "font-medium tabular-nums",
            tone === "over"
              ? "text-danger"
              : tone === "warning"
                ? "text-warning"
                : "text-ink-muted",
          )}
        >
          {remaining >= 0
            ? `${formatCurrency(remaining)} left`
            : `${formatCurrency(-remaining)} over budget`}
        </span>
      </div>
    </div>
  );
}

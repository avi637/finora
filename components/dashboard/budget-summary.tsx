import Link from "next/link";
import { BudgetMeter } from "@/components/budget/budget-meter";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency } from "@/lib/utils";

interface BudgetSummaryProps {
  spent: number;
  /** null when no budget was set for the period — show an invitation instead. */
  budget: number | null;
  period: string;
}

/** Compact budget panel for the dashboard's right column. */
export function BudgetSummary({ spent, budget, period }: BudgetSummaryProps) {
  return (
    <section
      aria-label={`Budget for ${period}`}
      className="flex h-full flex-col rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink">Monthly budget</h2>
        <span className="text-[13px] text-ink-muted">{period}</span>
      </div>

      {budget === null ? (
        <EmptyState
          title="No budget set"
          description="Set a monthly spending limit to track your progress."
          className="mt-4 flex-1 border-0 bg-transparent"
          action={
            <Link
              href="/budget"
              className="text-sm font-medium text-primary-hover hover:underline"
            >
              Set a budget
            </Link>
          }
        />
      ) : (
        <>
          <div className="mt-5 flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-ink-muted">Spent</span>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-ink">
                {formatCurrency(spent)}
              </span>
              <span className="text-sm tabular-nums text-ink-muted">
                of {formatCurrency(budget)}
              </span>
            </div>
          </div>

          <BudgetMeter spent={spent} budget={budget} className="mt-4" />
        </>
      )}

      <Link
        href="/budget"
        className="mt-auto w-fit pt-5 text-sm font-medium text-primary-hover hover:underline"
      >
        View budget
      </Link>
    </section>
  );
}

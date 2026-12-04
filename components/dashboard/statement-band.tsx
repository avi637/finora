import { cn } from "cn";
import { formatCurrency } from "@/lib/utils";

interface StatementBandProps {
  /** Period label, e.g. "November 2026". */
  period: string;
  income: number;
  expense: number;
  balance: number;
}

/**
 * The signature "statement band" (Design.md §1): income, expenses, and balance
 * on one shared ruled baseline — like a bank statement header — instead of a
 * row of identical cards. Figures scale 40px → 56px across breakpoints.
 */
export function StatementBand({
  period,
  income,
  expense,
  balance,
}: StatementBandProps) {
  const stats = [
    { label: "Income", value: formatCurrency(income), tone: "text-primary" },
    { label: "Expenses", value: formatCurrency(expense), tone: "text-ink" },
    { label: "Balance", value: formatCurrency(balance), tone: "text-ink" },
  ];

  return (
    <section
      aria-label={`Financial summary for ${period}`}
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-center justify-end">
        <span className="text-[13px] font-medium text-ink-muted">{period}</span>
      </div>

      <div className="mt-4 flex flex-col divide-y divide-border sm:mt-5 sm:flex-row sm:divide-x sm:divide-y-0">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-1.5 py-4 sm:flex-1 sm:px-6 sm:py-0 sm:first:pl-0 sm:last:pr-0"
          >
            <span className="text-[13px] font-medium text-ink-muted">
              {stat.label}
            </span>
            <span
              className={cn(
                "text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] tabular-nums sm:text-[44px] lg:text-[48px] xl:text-[56px]",
                stat.tone,
              )}
            >
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

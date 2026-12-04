import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { cn } from "cn";
import { EmptyState } from "@/components/shared/empty-state";
import type { Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface RecentTransactionsProps {
  /** Already limited to the newest rows by the page. */
  transactions: Transaction[];
}

/** Newest-first list with a link to the full history. */
export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <section
      aria-label="Recent transactions"
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink">
          Recent transactions
        </h2>
        <Link
          href="/transactions"
          className="text-sm font-medium text-primary-hover hover:underline"
        >
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description="Add your first income or expense to see it here."
          action={
            <Link
              href="/transactions"
              className="inline-flex h-9 items-center rounded-md bg-primary-hover px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover/95"
            >
              Add transaction
            </Link>
          }
          className="mt-4 border-0 bg-transparent"
        />
      ) : (
        <ul className="mt-1 divide-y divide-border">
          {transactions.map((t) => {
            const income = t.type === "income";
            return (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-md",
                    income
                      ? "bg-primary-tint text-primary-hover"
                      : "bg-surface-muted text-ink-muted",
                  )}
                >
                  {income ? (
                    <ArrowDownLeft className="size-4" />
                  ) : (
                    <ArrowUpRight className="size-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {t.description ?? t.category}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {t.category} · {formatDate(t.transaction_date)}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-sm font-medium tabular-nums",
                    income ? "text-primary-hover" : "text-ink",
                  )}
                >
                  {income ? "+" : "−"}
                  {formatCurrency(t.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

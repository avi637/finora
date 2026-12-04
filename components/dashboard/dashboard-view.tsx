import { PageHeader } from "@/components/layout/page-header";
import { BudgetSummary } from "@/components/dashboard/budget-summary";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { StatementBand } from "@/components/dashboard/statement-band";
import { ErrorBanner } from "@/components/shared/error-banner";
import type { Budget, MonthlyTotals, Transaction } from "@/lib/types";

type DashboardViewProps = {
  period: string;
  totals: MonthlyTotals;
  categorySpend: { category: string; amount: number }[];
  recent: Transaction[];
  budget: Budget | null;
  error: string | null;
};

/**
 * Presentational dashboard — every figure arrives as a prop from the server
 * page (Rules.md §2). No sample data, no client-side fetching.
 */
export function DashboardView({
  period,
  totals,
  categorySpend,
  recent,
  budget,
  error,
}: DashboardViewProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageHeader title="Dashboard" description="Your money at a glance." />

      {error ? <ErrorBanner message={error} /> : null}

      <StatementBand
        period={period}
        income={totals.income}
        expense={totals.expense}
        balance={totals.balance}
      />

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SpendingChart data={categorySpend} period={period} />
        </div>
        <div className="lg:col-span-5">
          <BudgetSummary
            spent={totals.expense}
            budget={budget ? Number(budget.amount) : null}
            period={period}
          />
        </div>
      </div>

      <RecentTransactions transactions={recent} />
    </div>
  );
}

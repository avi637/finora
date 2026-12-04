import { connection } from "next/server";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardTotals, getBudget } from "@/lib/supabase/queries";
import { currentMonthKey, formatMonthKey } from "@/lib/utils";

/**
 * Server Component: all numbers come from the DAL (Rules.md §3, §11).
 * Errors are shown inline by the view instead of blanking the screen (NFR-6).
 */
export default async function DashboardPage() {
  // The month comes from the clock — defer to request time for Cache Components.
  await connection();
  const month = currentMonthKey();
  const period = formatMonthKey(month);
  const [dataResult, budgetResult] = await Promise.allSettled([
    getDashboardTotals(),
    getBudget(month),
  ]);

  if (dataResult.status === "rejected") {
    console.error("[dashboard] totals failed:", dataResult.reason);
    return (
      <DashboardView
        period={period}
        totals={{ income: 0, expense: 0, balance: 0 }}
        categorySpend={[]}
        recent={[]}
        budget={null}
        error="Could not load your dashboard. Refresh the page or try again."
      />
    );
  }

  const data = dataResult.value;
  const budget =
    budgetResult.status === "fulfilled" ? budgetResult.value : null;
  if (budgetResult.status === "rejected") {
    console.error("[dashboard] budget failed:", budgetResult.reason);
  }

  return (
    <DashboardView
      period={period}
      totals={data.totals}
      categorySpend={data.categorySpend}
      recent={data.recent}
      budget={budget}
      error={null}
    />
  );
}

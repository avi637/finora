import { BudgetPageView } from "@/components/budget/budget-page-view";
import { connection } from "next/server";
import { getDashboardTotals, getBudget } from "@/lib/supabase/queries";
import { currentMonthKey } from "@/lib/utils";

/** Server Component: real budget + real spend from the DAL (Phase 5). */
export default async function BudgetPage() {
  // `currentMonthKey()` reads the clock — defer to request time (Cache Components).
  await connection();
  const month = currentMonthKey();
  const [budgetResult, totalsResult] = await Promise.allSettled([
    getBudget(month),
    getDashboardTotals(),
  ]);

  if (budgetResult.status === "rejected") {
    console.error("[budget] load failed:", budgetResult.reason);
  }
  if (totalsResult.status === "rejected") {
    console.error("[budget] spend load failed:", totalsResult.reason);
  }

  return (
    <BudgetPageView
      month={month}
      initialBudget={
        budgetResult.status === "fulfilled"
          ? budgetResult.value
            ? Number(budgetResult.value.amount)
            : null
          : null
      }
      spent={
        totalsResult.status === "fulfilled"
          ? totalsResult.value.totals.expense
          : 0
      }
      transactionCount={
        totalsResult.status === "fulfilled"
          ? totalsResult.value.recent.length
          : 0
      }
      loadError={
        budgetResult.status === "rejected" || totalsResult.status === "rejected"
          ? "Could not load your budget. Refresh the page or try again."
          : null
      }
    />
  );
}

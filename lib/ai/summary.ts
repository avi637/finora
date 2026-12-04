import "server-only";

import { getBudget, getCurrentUser, getDashboardTotals } from "@/lib/supabase/queries";
import { currentMonthKey, formatCurrency, formatMonthKey } from "@/lib/utils";

/**
 * Builds a plain-text, grounded summary of the CURRENT user's finances
 * (Architecture.md §12). The model receives aggregates only — never full
 * row dumps — and the session is resolved inside the DAL (Rules.md §15).
 */
export async function buildFinancialSummary(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("No active session.");
  }

  const month = currentMonthKey();
  const [{ totals, categorySpend, recent }, budget] = await Promise.all([
    getDashboardTotals(),
    getBudget(month),
  ]);

  const lines = [
    `Reporting period: ${formatMonthKey(month)} (${month}).`,
    `Income this month: ${formatCurrency(totals.income)}.`,
    `Expenses this month: ${formatCurrency(totals.expense)}.`,
    `All-time balance (income minus expenses): ${formatCurrency(totals.balance)}.`,
  ];

  if (categorySpend.length > 0) {
    const top = categorySpend
      .slice(0, 6)
      .map((c) => `${c.category} ${formatCurrency(c.amount)}`)
      .join("; ");
    lines.push(`This month's expenses by category: ${top}.`);
  } else {
    lines.push("No expenses recorded this month.");
  }

  if (budget) {
    const amount = Number(budget.amount);
    const pct = amount > 0 ? Math.round((totals.expense / amount) * 100) : 0;
    lines.push(
      `Budget for this month: ${formatCurrency(amount)}; ` +
        `${pct}% used; ${formatCurrency(amount - totals.expense)} remaining.`,
    );
  } else {
    lines.push("No budget has been set for this month.");
  }

  if (recent.length > 0) {
    lines.push(
      "Most recent transactions: " +
        recent
          .slice(0, 5)
          .map(
            (t) =>
              `${t.transaction_date} ${t.type} ${t.category} ` +
              `${formatCurrency(t.amount)}${t.description ? ` (${t.description})` : ""}`,
          )
          .join("; ") +
        ".",
    );
  } else {
    lines.push("No transactions recorded yet.");
  }

  lines.push(
    "If a figure is missing from this summary, say you don't have it. " +
      "Do not estimate or invent any user-specific number.",
  );

  return lines.join("\n");
}

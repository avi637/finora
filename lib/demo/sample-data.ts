/**
 * ⚠️ TEMPORARY SAMPLE DATA — Phase 2 UI scaffolding ONLY.
 *
 * This file exists so the five pages can be built and visually verified with
 * realistic content before the database is connected. Every import from this
 * file is replaced with real DAL queries in Phases 4–5 (Rules.md R4).
 * Nothing in production ships importing from `lib/demo/`.
 */
import { currentMonthKey } from "@/lib/utils";
import type { Budget, ChatMessage, MonthlyTotals, Transaction } from "@/lib/types";

const day = (d: number) => `${currentMonthKey()}-${String(d).padStart(2, "0")}`;
const at = (d: number) => `${day(d)}T10:00:00.000Z`;
const SAMPLE_USER_ID = "sample-user-id";

export const sampleTransactions: Transaction[] = [
  { id: "t01", user_id: SAMPLE_USER_ID, type: "income", category: "Salary", amount: 3500, transaction_date: day(1), description: "Monthly salary", created_at: at(1) },
  { id: "t02", user_id: SAMPLE_USER_ID, type: "expense", category: "Transport", amount: 60, transaction_date: day(2), description: "Metro card top-up", created_at: at(2) },
  { id: "t03", user_id: SAMPLE_USER_ID, type: "expense", category: "Food", amount: 142.3, transaction_date: day(3), description: "Weekly groceries", created_at: at(3) },
  { id: "t04", user_id: SAMPLE_USER_ID, type: "expense", category: "Education", amount: 499, transaction_date: day(4), description: "Online course fee", created_at: at(4) },
  { id: "t05", user_id: SAMPLE_USER_ID, type: "expense", category: "Shopping", amount: 189, transaction_date: day(5), description: "Winter jacket", created_at: at(5) },
  { id: "t06", user_id: SAMPLE_USER_ID, type: "expense", category: "Entertainment", amount: 14.99, transaction_date: day(6), description: "Streaming subscription", created_at: at(6) },
  { id: "t07", user_id: SAMPLE_USER_ID, type: "expense", category: "Bills", amount: 78.4, transaction_date: day(7), description: "Electricity bill", created_at: at(7) },
  { id: "t08", user_id: SAMPLE_USER_ID, type: "expense", category: "Food", amount: 86.4, transaction_date: day(8), description: "Coffee and lunches", created_at: at(8) },
  { id: "t09", user_id: SAMPLE_USER_ID, type: "expense", category: "Bills", amount: 45, transaction_date: day(9), description: "Internet", created_at: at(9) },
  { id: "t10", user_id: SAMPLE_USER_ID, type: "expense", category: "Transport", amount: 24.5, transaction_date: day(10), description: "Cab ride", created_at: at(10) },
  { id: "t11", user_id: SAMPLE_USER_ID, type: "expense", category: "Bills", amount: 29.99, transaction_date: day(11), description: "Phone plan", created_at: at(11) },
  { id: "t12", user_id: SAMPLE_USER_ID, type: "income", category: "Freelance", amount: 1350, transaction_date: day(12), description: "Design project", created_at: at(12) },
  { id: "t13", user_id: SAMPLE_USER_ID, type: "expense", category: "Health", amount: 34.6, transaction_date: day(13), description: "Pharmacy", created_at: at(13) },
  { id: "t14", user_id: SAMPLE_USER_ID, type: "expense", category: "Education", amount: 62, transaction_date: day(14), description: "Textbooks", created_at: at(14) },
  { id: "t15", user_id: SAMPLE_USER_ID, type: "expense", category: "Food", amount: 64.9, transaction_date: day(15), description: "Dinner out", created_at: at(15) },
  { id: "t16", user_id: SAMPLE_USER_ID, type: "expense", category: "Health", amount: 40, transaction_date: day(16), description: "Gym membership", created_at: at(16) },
  { id: "t17", user_id: SAMPLE_USER_ID, type: "expense", category: "Other", amount: 100, transaction_date: day(17), description: "Gift for a friend", created_at: at(17) },
  { id: "t18", user_id: SAMPLE_USER_ID, type: "expense", category: "Shopping", amount: 129.99, transaction_date: day(18), description: "Headphones", created_at: at(18) },
  { id: "t19", user_id: SAMPLE_USER_ID, type: "expense", category: "Other", amount: 100, transaction_date: day(19), description: "Cash withdrawal", created_at: at(19) },
  { id: "t20", user_id: SAMPLE_USER_ID, type: "expense", category: "Entertainment", amount: 85, transaction_date: day(20), description: "Concert ticket", created_at: at(20) },
];

function sumBy(type: Transaction["type"]): number {
  return sampleTransactions
    .filter((t) => t.type === type)
    .reduce((total, t) => total + t.amount, 0);
}

/** Derived from the rows above so every screen shows the same numbers. */
export const sampleTotals: MonthlyTotals = {
  income: sumBy("income"),
  expense: sumBy("expense"),
  balance: sumBy("income") - sumBy("expense"),
};

/** Expenses grouped by category, largest first (single source for the chart). */
export const sampleCategorySpend: { category: string; amount: number }[] =
  Object.entries(
    sampleTransactions
      .filter((t) => t.type === "expense")
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] ?? 0) + t.amount;
        return acc;
      }, {}),
  )
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

export const sampleBudget: Budget = {
  id: "b01",
  user_id: SAMPLE_USER_ID,
  month: currentMonthKey(),
  amount: 2000,
  created_at: at(1),
};

/** Demo conversation — replaced by real API responses in Phase 6. */
export const sampleMessages: ChatMessage[] = [
  {
    id: "m01",
    role: "user",
    content: "How am I doing financially this month?",
    created_at: at(18),
  },
  {
    id: "m02",
    role: "assistant",
    content:
      "Here's your month so far:\n\nYou've earned **$4,850.00** and spent **$1,786.07**, leaving **$3,063.93**. Your biggest category is Education at $561.00, followed by Shopping at $318.99.\n\nYou've used about **89%** of your $2,000.00 budget with a few days left, so keeping discretionary spending light would help you finish the month under budget.",
    created_at: at(18),
  },
];

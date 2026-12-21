import "server-only";

import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import type { Budget, MonthlyTotals, Profile, Transaction } from "@/lib/types";
import { createClient } from "./server";

/**
 * Data Access Layer (Architecture.md §5, Rules.md §11).
 * Every query in the app lives here — pages, actions, and the AI summary call
 * these functions instead of building `supabase.from(...)` calls inline.
 * Functions resolve the user *internally*, so a caller can never ask for
 * someone else's rows.
 */

/**
 * The signed-in user, verified server-side by Supabase (`getUser` validates
 * the JWT — it never trusts the cookie alone). Returns `null` when signed out.
 * Used at the top of every Server Action (Rules.md §13).
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    // No session is the normal signed-out case, not a failure.
    if (
      error.name === "AuthSessionMissingError" ||
      error.code === "AuthSessionMissingError"
    ) {
      return null;
    }
    console.error("[dal] getCurrentUser failed:", error.message);
    throw new Error("Could not verify your session. Please try again.");
  }

  return data.user;
}

/**
 * Session user + their profile row in one round trip — used by the signed-in
 * app layout (task 3.7). Returns `null` when nobody is signed in.
 * Wrapped in `React.cache` so layout + page share a single fetch per request.
 */
export const getSessionProfile = cache(async (): Promise<{
  user: User;
  profile: Profile | null;
} | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[dal] getSessionProfile failed:", error.message);
    throw new Error("Could not load your profile. Please refresh the page.");
  }

  return { user, profile: data };
});

/** --- Transactions / budgets / dashboard reads (tasks 4.2, 5.1, 5.5) ------- */

export type TransactionFilters = {
  type?: "income" | "expense";
  category?: string;
  dateFrom?: string; // 'YYYY-MM-DD'
  dateTo?: string;
};

function throwIfDbError(context: string, error: { message: string } | null) {
  if (error) {
    console.error(`[dal] ${context} failed:`, error.message);
    throw new Error(`Could not load ${context}. Please try again.`);
  }
}

/**
 * All transactions for the signed-in user, newest first, with optional
 * filters. RLS scopes the rows; the user is resolved internally (Rules.md §11).
 */
export const getTransactions = cache(
  async (filters: TransactionFilters = {}): Promise<Transaction[]> => {
    const user = await getCurrentUser();
    if (!user) return [];

    const supabase = await createClient();
    let query = supabase
      .from("transactions")
      .select("id, user_id, type, category, amount, transaction_date, description, created_at")
      .eq("user_id", user.id)
      .order("transaction_date", { ascending: false })
      // Same-day rows: newest entry first (checklist: "new row at the top").
      .order("created_at", { ascending: false });

    if (filters.type) query = query.eq("type", filters.type);
    if (filters.category) query = query.eq("category", filters.category);
    if (filters.dateFrom) query = query.gte("transaction_date", filters.dateFrom);
    if (filters.dateTo) query = query.lte("transaction_date", filters.dateTo);

    const { data, error } = await query;
    throwIfDbError("transactions", error);
    return data ?? [];
  },
);

/**
 * Dashboard aggregates in a single round trip: current-month income/expense
 * and all-time balance. DB-side aggregation instead of fetching every row
 * (Rules.md §11: "one select per need").
 */
export const getDashboardTotals = cache(async (): Promise<{
  totals: MonthlyTotals;
  categorySpend: { category: string; amount: number }[];
  recent: Transaction[];
}> => {
  const user = await getCurrentUser();
  if (!user) {
    return {
      totals: { income: 0, expense: 0, balance: 0 },
      categorySpend: [],
      recent: [],
    };
  }

  const supabase = await createClient();
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const monthEnd = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, "0")}-01`;

  const [monthRows, allRows] = await Promise.all([
    supabase
      .from("transactions")
      .select("type, category, amount")
      .eq("user_id", user.id)
      .gte("transaction_date", monthStart)
      .lt("transaction_date", monthEnd),
    supabase.from("transactions").select("type, amount").eq("user_id", user.id),
  ]);
  throwIfDbError("monthly totals", monthRows.error);
  throwIfDbError("balance", allRows.error);

  let income = 0;
  let expense = 0;
  const byCategory = new Map<string, number>();
  for (const row of monthRows.data ?? []) {
    const amount = Number(row.amount);
    if (row.type === "income") {
      income += amount;
    } else {
      expense += amount;
      byCategory.set(row.category, (byCategory.get(row.category) ?? 0) + amount);
    }
  }

  let balance = 0;
  for (const row of allRows.data ?? []) {
    balance += row.type === "income" ? Number(row.amount) : -Number(row.amount);
  }

  const { data: recent, error: recentError } = await supabase
    .from("transactions")
    .select("id, user_id, type, category, amount, transaction_date, description, created_at")
    .eq("user_id", user.id)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(6);
  throwIfDbError("recent transactions", recentError);

  return {
    totals: {
      income: Math.round(income * 100) / 100,
      expense: Math.round(expense * 100) / 100,
      balance: Math.round(balance * 100) / 100,
    },
    categorySpend: [...byCategory.entries()]
      .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
      .sort((a, b) => b.amount - a.amount),
    recent: recent ?? [],
  };
});

/**
 * All-time income and expense totals for the signed-in user — used to block
 * expenses that would push total spending above total income (owner rule).
 * Same row-summing approach as `getDashboardTotals`.
 */
export const getLifetimeTotals = cache(async (): Promise<{
  income: number;
  expense: number;
}> => {
  const user = await getCurrentUser();
  if (!user) throw new Error("Your session expired — sign in again.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("type, amount")
    .eq("user_id", user.id);
  throwIfDbError("lifetime totals", error);

  let income = 0;
  let expense = 0;
  for (const row of data ?? []) {
    if (row.type === "income") {
      income += Number(row.amount);
    } else {
      expense += Number(row.amount);
    }
  }

  return {
    income: Math.round(income * 100) / 100,
    expense: Math.round(expense * 100) / 100,
  };
});

/** Budget for a given month, or null when none was set (task 5.5). */
export const getBudget = cache(async (month: string): Promise<Budget | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budgets")
    .select("id, user_id, month, amount, created_at")
    .eq("user_id", user.id)
    .eq("month", month)
    .maybeSingle();
  throwIfDbError("budget", error);
  return data;
});

/** Insert a transaction for the signed-in user (task 4.2 write side). */
export async function addTransaction(input: {
  type: "income" | "expense";
  category: string;
  amount: number;
  transaction_date: string;
  description: string | null;
}): Promise<Transaction> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Your session expired — sign in again.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .insert({
      user_id: user.id,
      type: input.type,
      category: input.category,
      amount: input.amount,
      transaction_date: input.transaction_date,
      description: input.description,
    })
    .select("id, user_id, type, category, amount, transaction_date, description, created_at")
    .single();

  if (error) {
    console.error("[dal] addTransaction failed:", error.message);
    throw new Error("Could not save the transaction. Please try again.");
  }
  return data;
}

/** Delete a transaction owned by the signed-in user (task 4.2 write side). */
export async function deleteTransaction(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Your session expired — sign in again.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("[dal] deleteTransaction failed:", error.message);
    throw new Error("Could not delete the transaction. Please try again.");
  }
}

/** Insert or update the user's budget for a month (task 5.5). */
export async function setBudget(month: string, amount: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Your session expired — sign in again.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("budgets")
    .upsert(
      { user_id: user.id, month, amount },
      { onConflict: "user_id, month" },
    );

  if (error) {
    console.error("[dal] setBudget failed:", error.message);
    throw new Error("Could not save the budget. Please try again.");
  }
}

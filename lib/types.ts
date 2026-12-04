/**
 * Shared row types — hand-written to match the database schema exactly
 * (Architecture.md §6). Used by pages, components, and the DAL in later phases.
 */

export type TransactionType = "income" | "expense";

export interface Profile {
  id: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  category: string;
  amount: number;
  transaction_date: string; // 'YYYY-MM-DD'
  description: string | null;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  month: string; // 'YYYY-MM'
  amount: number;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface MonthlyTotals {
  income: number;
  expense: number;
  balance: number;
}

/** Signed-in user summary shown in the app chrome (sidebar + mobile nav). */
export interface SessionUser {
  name: string;
  email: string;
}

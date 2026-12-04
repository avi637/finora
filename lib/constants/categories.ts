/**
 * The one and only category list (Architecture §6).
 * Shared by the transaction form, filters, chart, and AI summary.
 * Categories are a frozen constant — never a database table.
 */

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Other"] as const;

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Bills",
  "Education",
  "Health",
  "Other",
] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type Category = IncomeCategory | ExpenseCategory;
export type TransactionType = "income" | "expense";

export const TRANSACTION_TYPES: readonly TransactionType[] = [
  "income",
  "expense",
];

export const CATEGORIES_BY_TYPE: Record<TransactionType, readonly string[]> = {
  income: INCOME_CATEGORIES,
  expense: EXPENSE_CATEGORIES,
};

export function isValidType(value: string): value is TransactionType {
  return value === "income" || value === "expense";
}

export function isValidCategory(
  type: TransactionType,
  category: string,
): boolean {
  return CATEGORIES_BY_TYPE[type].includes(category);
}

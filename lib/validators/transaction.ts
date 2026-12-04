import { z } from "zod";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants/categories";

/**
 * Transaction form validation (Rules.md §9).
 * The SAME schema runs in the client form (UX) and inside the Server Action
 * (authority). The server result is the one that counts.
 *
 * Amounts arrive as strings from FormData and are stored positive — `type`
 * supplies the sign (Architecture.md §6). Two decimals maximum.
 */

const amountSchema = z
  .string()
  .trim()
  .min(1, "Enter an amount.")
  .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), {
    message: "Amount must be a positive number with at most 2 decimals.",
  })
  .refine((value) => Number(value) > 0, {
    message: "Amount must be greater than 0.",
  })
  .transform((value) => Math.round(Number(value) * 100) / 100);

// A real calendar date, not just a pattern: rejects e.g. 2026-02-30.
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
  .refine((value) => {
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return (
      date.getFullYear() === y &&
      date.getMonth() === m - 1 &&
      date.getDate() === d
    );
  }, "Choose a valid date.");

const baseSchema = z.object({
  amount: amountSchema,
  transaction_date: dateSchema,
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or fewer.")
    .optional()
    .transform((value) => (value ? value : null)),
});

/** Discriminated union so the category must belong to the chosen type. */
export const transactionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("income"),
    category: z.enum(INCOME_CATEGORIES),
  }),
  z.object({
    type: z.literal("expense"),
    category: z.enum(EXPENSE_CATEGORIES),
  }),
]).and(baseSchema);

/** Month key for budget validation ('YYYY-MM'). */
export const monthKeySchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid month.");

export const budgetSchema = z.object({
  month: monthKeySchema,
  amount: amountSchema,
});

/** First validation message in a consistent plain-language form. */
export function firstValidationMessage(
  issues: { message: string }[],
): string {
  return issues[0]?.message ?? "Check your details and try again.";
}

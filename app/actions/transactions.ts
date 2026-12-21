"use server";

import { revalidatePath } from "next/cache";
import {
  addTransaction,
  deleteTransaction,
  getLifetimeTotals,
} from "@/lib/supabase/queries";
import {
  firstValidationMessage,
  transactionSchema,
} from "@/lib/validators/transaction";
import { formatCurrency } from "@/lib/utils";

/** Shape consumed by `useActionState` in the add form (Rules.md §9). */
export type TransactionFormState = {
  ok: boolean;
  message: string;
  /** Machine-readable failure reason so the UI can raise a notification. */
  code?: "expense-over-income";
} | null;

/**
 * Add transaction: validate → block expenses above income → DAL (which
 * resolves the session) → revalidate. Every action re-verifies the session
 * via the DAL (Rules.md §13); direct POSTs to this action cannot bypass that.
 */
export async function addTransactionAction(
  _prevState: TransactionFormState,
  formData: FormData,
): Promise<TransactionFormState> {
  const raw = Object.fromEntries(formData);
  const parsed = transactionSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      ok: false,
      message: firstValidationMessage(parsed.error.issues),
    };
  }

  try {
    // Owner rule: total expenses must never exceed total income. The check
    // runs server-side (the authority) with real totals from the DAL.
    if (parsed.data.type === "expense") {
      const totals = await getLifetimeTotals();
      const projectedExpense =
        Math.round((totals.expense + parsed.data.amount) * 100) / 100;
      if (projectedExpense > totals.income) {
        return {
          ok: false,
          code: "expense-over-income",
          message: `You can't add this expense — it would push your expenses (${formatCurrency(projectedExpense)}) above your income (${formatCurrency(totals.income)}). Add income first, or enter a smaller amount.`,
        };
      }
    }

    await addTransaction({
      type: parsed.data.type,
      category: parsed.data.category,
      amount: parsed.data.amount,
      transaction_date: parsed.data.transaction_date,
      description: parsed.data.description,
    });
  } catch (error) {
    // Expected/session errors from the DAL carry a human message already.
    if (error instanceof Error) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Could not save the transaction." };
  }

  revalidatePath("/");
  return { ok: true, message: "Transaction added." };
}

/** Delete transaction by id — ownership is enforced by RLS in the DAL. */
export async function deleteTransactionAction(
  id: string,
): Promise<{ ok: boolean; message: string }> {
  if (typeof id !== "string" || id.length === 0) {
    return { ok: false, message: "No transaction selected." };
  }

  try {
    await deleteTransaction(id);
  } catch (error) {
    console.error("[actions] deleteTransactionAction failed:", error);
    if (error instanceof Error) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Could not delete the transaction." };
  }

  revalidatePath("/");
  return { ok: true, message: "Transaction deleted." };
}

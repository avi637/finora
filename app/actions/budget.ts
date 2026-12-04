"use server";

import { revalidatePath } from "next/cache";
import { setBudget } from "@/lib/supabase/queries";
import { budgetSchema, firstValidationMessage } from "@/lib/validators/transaction";

/** Shape consumed by `useActionState` in the budget form. */
export type BudgetFormState = { ok: boolean; message: string } | null;

/** Set or update the signed-in user's budget for a month (PRD FR-3.1). */
export async function setBudgetAction(
  _prevState: BudgetFormState,
  formData: FormData,
): Promise<BudgetFormState> {
  const parsed = budgetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: firstValidationMessage(parsed.error.issues) };
  }

  try {
    await setBudget(parsed.data.month, parsed.data.amount);
  } catch (error) {
    if (error instanceof Error) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Could not save the budget." };
  }

  revalidatePath("/");
  return { ok: true, message: "Budget saved." };
}

"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/lib/validators/profile";

/** Shape consumed by `useActionState` in the settings profile form. */
export type ProfileFormState = { ok: boolean; message: string } | null;

/** Updates the signed-in user's display name (PRD FR-5.2). */
export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  // 1. Validate input (the server is the authority — Rules.md §9).
  const parsed = updateProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Check your details and try again.",
    };
  }

  // 2. Verify the session — never trust the caller (Rules.md §13).
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "Your session expired — sign in again." };
  }

  // 3. Mutate. RLS scopes the row to `auth.uid() = id` (Rules.md §12);
  //    the DAL resolved the user, so no client-supplied id is involved.
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  if (error) {
    console.error("[actions] updateProfile failed:", error.message);
    return {
      ok: false,
      message: "Couldn't save your profile — please try again.",
    };
  }

  // 4. Refresh the UI (Rules.md §3).
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved." };
}

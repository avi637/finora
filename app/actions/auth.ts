"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/validators/auth";

/** Shape consumed by `useActionState` in the auth forms (Rules.md §9). */
export type AuthFormState = { ok: boolean; message: string } | null;

/** Turns Supabase auth errors into plain-language guidance (Rules.md §10). */
function friendlyAuthError(raw: string): string {
  const message = raw.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "Email or password is incorrect.";
  }
  if (message.includes("user already registered")) {
    return "An account with this email already exists — try signing in instead.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirm your email first — open the link we sent you, then sign in.";
  }
  if (message.includes("rate limit") || message.includes("request this after")) {
    return "Too many attempts — wait a minute and try again.";
  }
  if (message.includes("password should be")) {
    return "Choose a password with at least 8 characters.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Can't reach the server — check your internet connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

/** First validation message, or a generic prompt when parsing fails oddly. */
function firstIssue(issues: { message: string }[]): string {
  return issues[0]?.message ?? "Check your details and try again.";
}

export async function signIn(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: firstIssue(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { ok: false, message: friendlyAuthError(error.message) };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUp(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: firstIssue(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
    },
  });

  if (error) {
    return { ok: false, message: friendlyAuthError(error.message) };
  }

  // Email confirmation disabled in the project settings → session comes back
  // immediately. Enabled → no session yet; tell the user to check their inbox.
  if (!data.session) {
    return {
      ok: true,
      message: "Almost there — open the confirmation link we emailed you, then sign in.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut(): Promise<AuthFormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("[auth] signOut failed:", error.message);
    return {
      ok: false,
      message: "Sign-out failed — check your connection and try again.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/login");
}

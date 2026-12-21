"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validators/auth";

/** Shape consumed by `useActionState` in the auth forms (Rules.md §9). */
export type AuthFormState = { ok: boolean; message: string } | null;

/** Turns Supabase auth errors into plain-language guidance (Rules.md §10). */
function friendlyAuthError(raw: string, code?: string): string {
  const message = raw.toLowerCase();
  // Hosted Supabase rejects addresses it can't mail (example/test domains,
  // dead MX) with email_address_invalid — only when actually sending mail.
  if (
    code === "email_address_invalid" ||
    (message.includes("email address") && message.includes("is invalid"))
  ) {
    return "We can't send email to this address — check it for typos, or use another one.";
  }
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
  if (message.includes("different from the old")) {
    return "Choose a password different from your old one.";
  }
  if (message.includes("password should be")) {
    return "Choose a password with at least 8 characters.";
  }
  if (message.includes("smtp") || message.includes("email delivery")) {
    return "Password-reset emails aren't configured yet — ask the administrator to set up email delivery in Supabase.";
  }
  if (message.includes("session")) {
    return "Your reset link has expired or was already used — request a new one.";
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
    return { ok: false, message: friendlyAuthError(error.message, error.code) };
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
    return { ok: false, message: friendlyAuthError(error.message, error.code) };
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

/** Generic success copy — never reveals whether an account exists. */
const RESET_SENT_MESSAGE =
  "If an account exists for that email, a reset link is on its way — check your inbox and spam folder.";

/**
 * "Forgot password?" (login page): emails a reset link that lands on
 * /reset-password. The redirect URL is built from server-side headers, never
 * from client input (Rules.md §13), and must be allow-listed in Supabase
 * (Authentication → URL Configuration).
 */
export async function sendPasswordReset(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: firstIssue(parsed.error.issues) };
  }

  const supabase = await createClient();

  const headerStore = await headers();
  const host = headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${protocol}://${host}` : "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo: `${origin}/reset-password` },
  );

  if (error) {
    // Don't reveal whether the email is registered (enumeration guard).
    if (error.message.toLowerCase().includes("user not found")) {
      return { ok: true, message: RESET_SENT_MESSAGE };
    }
    return { ok: false, message: friendlyAuthError(error.message) };
  }

  return { ok: true, message: RESET_SENT_MESSAGE };
}

/**
 * Sets a new password from the /reset-password page. Requires the recovery
 * session created by the email link; a missing/expired session maps to a
 * friendly "request a new link" message via `friendlyAuthError`.
 */
export async function updatePassword(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: firstIssue(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { ok: false, message: friendlyAuthError(error.message) };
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

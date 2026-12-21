import { z } from "zod";

/**
 * Auth input validation (Rules.md §9).
 * The SAME schemas run in the client form (UX) and inside the Server Action
 * (authority) — the server result is the one that counts.
 */

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Enter your full name (at least 2 characters).")
  .max(100, "Name must be 100 characters or fewer.");

export const emailSchema = z
  .email("Enter a valid email address.")
  .max(254, "Email must be 254 characters or fewer.");

export const passwordSchema = z
  .string()
  .min(8, "Choose a password with at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

export const signInSchema = z.object({
  email: emailSchema,
  // Sign-in only checks presence: length rules belong to sign-up, and an
  // existing account may predate today's policy.
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
});

/** "Forgot password?" — only an email address is needed to send the link. */
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

/** New password entered on the /reset-password page. */
export const resetPasswordSchema = z.object({
  password: passwordSchema,
});

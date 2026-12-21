"use client";

import { useActionState, useMemo } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { sendPasswordReset, type AuthFormState } from "@/app/actions/auth";
import { guardAction } from "@/lib/utils";

/** Shown when the request itself can't reach the server (offline). */
const OFFLINE_STATE: AuthFormState = {
  ok: false,
  message: "Can't reach the server — check your internet connection and try again.",
};
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorBanner } from "@/components/shared/error-banner";

/** "Forgot password?" — one email field, then a sent-state message. */
export default function ForgotPasswordPage() {
  const guardedAction = useMemo(
    () => guardAction(OFFLINE_STATE, sendPasswordReset),
    [],
  );
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    guardedAction,
    null,
  );
  const invalid = state !== null && !state.ok;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <h1 className="font-heading text-xl leading-snug font-medium text-ink">
          Forgot your password?
        </h1>
        <CardDescription>
          Enter your email and we&apos;ll send you a reset link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              aria-invalid={invalid}
            />
          </div>

          {state && !state.ok ? <ErrorBanner message={state.message} /> : null}
          {state?.ok ? (
            <p role="status" className="text-sm font-medium text-primary-hover">
              {state.message}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={pending}>
            <MailCheck aria-hidden="true" />
            {pending ? "Sending link…" : "Send reset link"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-muted">
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-medium text-primary-hover hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

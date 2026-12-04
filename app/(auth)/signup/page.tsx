"use client";

import { useActionState, useMemo } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { signUp, type AuthFormState } from "@/app/actions/auth";
import { guardAction } from "@/lib/utils";

/** Shown when the sign-up request itself can't reach the server (offline). */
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

export default function SignupPage() {
  // Offline/network failure must land in the ErrorBanner, not React's overlay.
  const guardedAction = useMemo(() => guardAction(OFFLINE_STATE, signUp), []);
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    guardedAction,
    null,
  );
  const invalid = state !== null && !state.ok;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <h1 className="font-heading text-xl leading-snug font-medium text-ink">
          Create your account
        </h1>
        <CardDescription>
          Start tracking your money in under a minute.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="signup-name">Full name</Label>
            <Input
              id="signup-name"
              name="fullName"
              placeholder="Alex Rivera"
              autoComplete="name"
              required
              aria-invalid={invalid}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="signup-email">Email</Label>
            <Input
              id="signup-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              aria-invalid={invalid}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="signup-password">Password</Label>
            <Input
              id="signup-password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              minLength={8}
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
            <UserPlus aria-hidden="true" />
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary-hover hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

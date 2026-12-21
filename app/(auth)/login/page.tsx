"use client";

import { useActionState, useMemo } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { signIn, type AuthFormState } from "@/app/actions/auth";
import { guardAction } from "@/lib/utils";

/** Shown when the sign-in request itself can't reach the server (offline). */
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

export default function LoginPage() {
  // Offline/network failure must land in the ErrorBanner, not React's overlay.
  const guardedAction = useMemo(() => guardAction(OFFLINE_STATE, signIn), []);
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    guardedAction,
    null,
  );
  const invalid = state !== null && !state.ok;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <h1 className="font-heading text-xl leading-snug font-medium text-ink">
          Welcome back
        </h1>
        <CardDescription>Sign in to see your finances.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              aria-invalid={invalid}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              aria-invalid={invalid}
            />
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-primary-hover hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {state && !state.ok ? <ErrorBanner message={state.message} /> : null}

          <Button type="submit" className="w-full" disabled={pending}>
            <LogIn aria-hidden="true" />
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-muted">
          No account yet?{" "}
          <Link href="/signup" className="font-medium text-primary-hover hover:underline">
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

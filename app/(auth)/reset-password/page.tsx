"use client";

import { useEffect, useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { updatePassword, type AuthFormState } from "@/app/actions/auth";
import { guardAction } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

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

type LinkStatus = "checking" | "ready" | "expired";

/**
 * Landing page for the password-reset email link. Waits for Supabase to
 * exchange the link's code into a recovery session, then shows the
 * new-password form. No session (or a rejected/expired code) → a message
 * with a way to request a fresh link.
 */
export default function ResetPasswordPage() {
  const guardedAction = useMemo(
    () => guardAction(OFFLINE_STATE, updatePassword),
    [],
  );
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    guardedAction,
    null,
  );
  const invalid = state !== null && !state.ok;
  const [linkStatus, setLinkStatus] = useState<LinkStatus>("checking");

  useEffect(() => {
    const supabase = createClient();
    const hasCode = new URLSearchParams(window.location.search).has("code");
    let settled = false;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session) {
          // Recovery session (or an existing sign-in) → the form can show.
          settled = true;
          setLinkStatus("ready");
        } else if (event === "INITIAL_SESSION" && !hasCode) {
          // Visited directly with no reset link in the URL.
          settled = true;
          setLinkStatus("expired");
        }
      },
    );

    // A rejected or expired code never produces a session event — resolve it.
    const timer = setTimeout(() => {
      if (!settled) setLinkStatus("expired");
    }, 5000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  if (linkStatus === "checking") {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="font-heading text-xl leading-snug font-medium text-ink">
            Checking your link…
          </h1>
          <CardDescription>
            One moment while we verify your reset link.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (linkStatus === "expired") {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="font-heading text-xl leading-snug font-medium text-ink">
            Reset link expired
          </h1>
          <CardDescription>
            This link is invalid, expired, or was already used.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Button asChild className="w-full">
            <Link href="/forgot-password">Request a new link</Link>
          </Button>
          <p className="text-center text-sm text-ink-muted">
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

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <h1 className="font-heading text-xl leading-snug font-medium text-ink">
          Set a new password
        </h1>
        <CardDescription>
          Choose a new password for your Finora account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reset-password">New password</Label>
            <Input
              id="reset-password"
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

          <Button type="submit" className="w-full" disabled={pending}>
            <KeyRound aria-hidden="true" />
            {pending ? "Updating…" : "Set new password"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-muted">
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

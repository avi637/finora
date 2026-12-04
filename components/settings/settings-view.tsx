"use client";

import { useActionState, useMemo } from "react";
import { LogOut, Save } from "lucide-react";
import { signOut, type AuthFormState } from "@/app/actions/auth";
import { updateProfile, type ProfileFormState } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorBanner } from "@/components/shared/error-banner";
import { CURRENCY, guardAction } from "@/lib/utils";

type SettingsViewProps = {
  initialName: string;
  email: string;
  /** Active AI provider label (read-only — PRD FR-5.4). */
  provider: string;
};

/** Shown when a save/sign-out request can't reach the server (offline). */
const SAVE_OFFLINE: ProfileFormState = {
  ok: false,
  message: "Couldn't save your profile — check your connection and try again.",
};
const SIGNOUT_OFFLINE: AuthFormState = {
  ok: false,
  message: "Sign-out failed — check your connection and try again.",
};

/** Client view for Settings: profile form + session controls (PRD §7.E). */
export function SettingsView({ initialName, email, provider }: SettingsViewProps) {
  // Offline/network failure must land in the ErrorBanner, not React's overlay.
  const guardedSave = useMemo(() => guardAction(SAVE_OFFLINE, updateProfile), []);
  const guardedSignOut = useMemo(() => guardAction(SIGNOUT_OFFLINE, signOut), []);
  const [profileState, saveProfile, saving] = useActionState<
    ProfileFormState,
    FormData
  >(guardedSave, null);
  const [signOutState, doSignOut, signingOut] = useActionState<
    AuthFormState,
    FormData
  >(guardedSignOut, null);

  const nameInvalid = profileState !== null && !profileState.ok;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageHeader
        title="Settings"
        description="Your profile, security, and account."
      />

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        {/* Profile */}
        <section
          aria-label="Profile"
          className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:col-span-7"
        >
          <h2 className="text-[15px] font-semibold text-ink">Profile</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Used for your avatar initials and sign-in.
          </p>

          <form action={saveProfile} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-name">Full name</Label>
              <Input
                id="settings-name"
                name="fullName"
                defaultValue={initialName}
                autoComplete="name"
                required
                aria-invalid={nameInvalid}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-email">Email</Label>
              <Input
                id="settings-email"
                value={email}
                readOnly
                disabled
                className="bg-surface-muted"
              />
              <p className="text-[13px] text-ink-muted">
                Your sign-in email can’t be changed in the MVP.
              </p>
            </div>

            {profileState && !profileState.ok ? (
              <ErrorBanner message={profileState.message} />
            ) : null}

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>
                <Save aria-hidden="true" />
                {saving ? "Saving…" : "Save changes"}
              </Button>
              {profileState?.ok ? (
                <span role="status" className="text-sm font-medium text-primary-hover">
                  {profileState.message}
                </span>
              ) : null}
            </div>
          </form>
        </section>

        {/* Security + account */}
        <div className="flex flex-col gap-4 sm:gap-6 lg:col-span-5">
          <section
            aria-label="Security"
            className="rounded-xl border border-border bg-card p-5 sm:p-6"
          >
            <h2 className="text-[15px] font-semibold text-ink">Security</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Password management is handled by Supabase Auth.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 w-full"
              disabled
            >
              Change password (coming soon)
            </Button>
          </section>

          <section
            aria-label="Preferences"
            className="rounded-xl border border-border bg-card p-5 sm:p-6"
          >
            <h2 className="text-[15px] font-semibold text-ink">Preferences</h2>
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">AI provider</dt>
                <dd className="font-medium text-ink">{provider}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Currency</dt>
                <dd className="font-medium text-ink">
                  {CURRENCY.symbol} {CURRENCY.code}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[13px] text-ink-muted">
              Read-only in the MVP — set by the app configuration.
            </p>
          </section>

          <section
            aria-label="Sign out"
            className="rounded-xl border border-border bg-card p-5 sm:p-6"
          >
            <h2 className="text-[15px] font-semibold text-ink">Session</h2>
            <Separator className="my-4" />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 text-sm text-ink-muted">
                Signed in as{" "}
                <span className="font-medium text-ink">{email}</span>
              </div>
              <form action={doSignOut}>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={signingOut}
                >
                  <LogOut aria-hidden="true" />
                  {signingOut ? "Signing out…" : "Sign out"}
                </Button>
              </form>
            </div>
            {signOutState && !signOutState.ok ? (
              <div className="mt-3">
                <ErrorBanner message={signOutState.message} />
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

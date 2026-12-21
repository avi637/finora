import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { getSessionProfile } from "@/lib/supabase/queries";
import type { SessionUser } from "@/lib/types";
import { displayNameFromEmail } from "@/lib/utils";

/**
 * The signed-in shell always reads the session at request time (Rules.md §3 —
 * an auth check must never be cached), so these routes can't navigate
 * "instantly" by design. Declaring it here stops the dev overlay from
 * flagging every navigation as an insight (Next.js instant-navigation docs).
 */
export const instant = false;

/**
 * Shell for the five signed-in sections (Architecture §8).
 *
 * The session read happens here, server-side, behind a `<Suspense>` boundary
 * as Cache Components requires (task 3.7). `proxy.ts` only does optimistic
 * redirects — this is the real check (Rules.md §3): no session → /login.
 */
async function SessionChrome() {
  // The session read checks token expiry with `Date.now()` — defer to
  // request time (Cache Components), same as the dashboard/budget pages.
  await connection();
  const session = await getSessionProfile();
  if (!session) {
    redirect("/login");
  }

  const email = session.user.email ?? "";
  const user: SessionUser = {
    name: session.profile?.full_name?.trim() || displayNameFromEmail(email),
    email,
  };

  return (
    <>
      <MobileNav user={user} />
      <Sidebar user={user} />
    </>
  );
}

/** Same silhouette as the chrome so nothing jumps when the session streams in. */
function ChromeSkeleton() {
  return (
    <>
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <div className="h-5 w-24 animate-pulse rounded-md bg-surface-muted" />
        <div className="size-9 animate-pulse rounded-md bg-surface-muted" />
      </header>

      {/* Desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-62 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 shrink-0 items-center px-5">
          <div className="h-5 w-24 animate-pulse rounded-md bg-surface-muted" />
        </div>
        <div className="flex-1 space-y-3 px-4 py-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="h-8 animate-pulse rounded-md bg-surface-muted"
            />
          ))}
        </div>
        <div className="flex items-center gap-3 border-t border-border px-4 py-4">
          <div className="size-8 shrink-0 animate-pulse rounded-full bg-surface-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-24 animate-pulse rounded bg-surface-muted" />
            <div className="h-3 w-32 animate-pulse rounded bg-surface-muted" />
          </div>
        </div>
      </aside>
    </>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<ChromeSkeleton />}>
        <SessionChrome />
      </Suspense>
      <div className="lg:pl-62">
        <main className="mx-auto w-full max-w-[1200px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

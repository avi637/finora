"use client";

import type { SessionUser } from "@/lib/types";
import { NavLinks } from "./nav-links";
import { Wordmark } from "./wordmark";

/** Signed-in user chip — shown at the bottom of the sidebar and in the mobile sheet. */
export function UserChip({ user }: { user: SessionUser }) {
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-3 px-4 py-4">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-tint text-xs font-semibold text-primary-hover"
      >
        {initials}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{user.name}</p>
        <p className="truncate text-xs text-ink-muted">{user.email}</p>
      </div>
    </div>
  );
}

/** Desktop sidebar — 248px rail, hidden below lg (Design.md §6). */
export function Sidebar({ user }: { user: SessionUser }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-62 flex-col border-r border-border bg-card lg:flex">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Wordmark />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <NavLinks />
      </div>
      <div className="shrink-0 border-t border-border">
        <UserChip user={user} />
      </div>
    </aside>
  );
}

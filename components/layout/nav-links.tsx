"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { NAV_ITEMS } from "./nav-items";

/** Shared nav list used by the desktop sidebar and the mobile sheet. */
export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary-tint font-medium text-ink"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            <Icon
              aria-hidden="true"
              className={cn("size-4 shrink-0", active && "text-primary")}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

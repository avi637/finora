"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { NavLinks } from "./nav-links";
import { UserChip } from "./sidebar";
import { Wordmark } from "./wordmark";
import type { SessionUser } from "@/lib/types";

/** Mobile/tablet chrome: sticky top bar + slide-over navigation (Design.md §7). */
export function MobileNav({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <Wordmark />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" />
        </Button>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="w-72 gap-0 p-0"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            // Controlled sheet with no <SheetTrigger>: skip Radix's default
            // (focus a trigger we don't have) and return focus to the
            // hamburger button that opened the menu (WCAG 2.4.3).
            event.preventDefault();
            document
              .querySelector<HTMLElement>('[aria-label="Open navigation menu"]')
              ?.focus();
          }}
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
            <Wordmark />
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <NavLinks onNavigate={() => setOpen(false)} />
          </div>
          <div className="shrink-0 border-t border-border">
            <UserChip user={user} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

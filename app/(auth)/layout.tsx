import type { ReactNode } from "react";
import { Wordmark } from "@/components/layout/wordmark";

/** Centered single-column shell for /login and /signup (Architecture §7). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center justify-center">
        <Wordmark />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pb-16 sm:items-center">
        {children}
      </main>
      <footer className="pb-6 text-center text-xs text-ink-muted">
        Finora — Your Money. Your Clarity.
      </footer>
    </div>
  );
}

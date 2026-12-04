import { cn } from "cn";

export { cn };

/**
 * Single currency for the whole app (PRD assumption A-1).
 * Change these three values if the project should display ₹ instead of $.
 */
export const CURRENCY = {
  code: "USD",
  symbol: "$",
  locale: "en-US",
} as const;

/** Format an amount as money: 1234.5 -> "$1,234.50" (optionally with sign). */
export function formatCurrency(
  amount: number,
  options?: { signed?: boolean },
): string {
  const formatted = new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  if (!options?.signed) return formatted;
  if (amount > 0) return `+${formatted}`;
  if (amount < 0) return `-${formatted}`;
  return formatted;
}

/** Compact money for chart tooltips / axis: 1234 -> "$1,234" (no decimals). */
export function formatCurrencyCompact(amount: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Month key helpers. Months are stored as 'YYYY-MM' (Architecture §6 budgets).
 * All dates are handled as plain 'YYYY-MM-DD' strings to avoid timezone bugs.
 */

export function toMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function currentMonthKey(): string {
  return toMonthKey(new Date());
}

/** '2026-11' -> 'November 2026' */
export function formatMonthKey(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString(CURRENCY.locale, {
    month: "long",
    year: "numeric",
  });
}

/** '2026-11-29' -> 'Nov 29, 2026' (parses the date part only, no timezone shift) */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(year, month - 1, day).toLocaleDateString(CURRENCY.locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Today as 'YYYY-MM-DD' — default for new transaction dates. */
export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** 'alex@example.com' -> 'Alex' — fallback when a profile has no name yet. */
export function displayNameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const first = local.split(/[._\-+]/)[0] ?? "";
  if (!first) return email;
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/**
 * Wraps a **server action before it enters `useActionState`** so a failed
 * network request (offline, server unreachable) resolves to `fallback` as
 * normal action state instead of rejecting into React's error overlay —
 * SMOKE-CHECKLIST item 14. Matches the try/catch pattern already used in
 * `transactions-view`. Next.js control-flow rejections (`redirect()` after a
 * successful sign-in/out) are rethrown untouched so navigation still happens.
 *
 * Note: wrapping the dispatch returned by `useActionState` does NOT work —
 * that dispatch is typed `void` and reports rejections from its own internals.
 */
export function guardAction<State, Args extends unknown[]>(
  fallback: State,
  action: (...args: Args) => Promise<State>,
): (...args: Args) => Promise<State> {
  return async (...args: Args): Promise<State> => {
    try {
      return await action(...args);
    } catch (error) {
      const isRedirect =
        typeof error === "object" &&
        error !== null &&
        "digest" in error &&
        typeof error.digest === "string" &&
        error.digest.startsWith("NEXT_REDIRECT");
      if (isRedirect) throw error;
      return fallback;
    }
  };
}

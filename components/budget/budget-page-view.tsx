"use client";

import { useActionState, useMemo, useState } from "react";
import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BudgetMeter, budgetTone } from "@/components/budget/budget-meter";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorBanner } from "@/components/shared/error-banner";
import { Separator } from "@/components/ui/separator";
import { setBudgetAction, type BudgetFormState } from "@/app/actions/budget";
import {
  CURRENCY,
  currentMonthKey,
  formatCurrency,
  formatMonthKey,
  guardAction,
} from "@/lib/utils";

const LAST_MONTHS = 6;

/** Shown when the save request itself can't reach the server (offline). */
const OFFLINE_STATE: BudgetFormState = {
  ok: false,
  message: "Couldn't save the budget — check your connection and try again.",
};

/** Builds a month list ending with the current month: 'YYYY-MM' strings. */
function recentMonths(count: number, current: string): string[] {
  const [year, month] = current.split("-").map(Number);
  const months: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(year, month - 1 - i, 1);
    months.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
    );
  }
  return months;
}

type BudgetPageViewProps = {
  month: string;
  initialBudget: number | null;
  spent: number;
  transactionCount: number;
  loadError: string | null;
};

/** Interactive budget screen — writes via a Server Action (Rules.md §3). */
export function BudgetPageView({
  month,
  initialBudget,
  spent,
  transactionCount,
  loadError,
}: BudgetPageViewProps) {
  // Offline/network failure must land in the ErrorBanner, not React's overlay.
  const guardedAction = useMemo(() => guardAction(OFFLINE_STATE, setBudgetAction), []);
  const [state, formAction, pending] = useActionState<BudgetFormState, FormData>(
    guardedAction,
    null,
  );
  const [selectedMonth, setSelectedMonth] = useState(month);
  const [amountInput, setAmountInput] = useState("");

  // After a successful save the action state carries the new amount; fall
  // back to the server-provided value on first render / reload.
  const savedAmount =
    state?.ok && amountInput ? Number(amountInput) : null;
  const budget = savedAmount ?? initialBudget;
  const isCurrentMonth = selectedMonth === currentMonthKey();
  const shownSpent = isCurrentMonth ? spent : 0;
  const pct = budget && budget > 0 ? Math.round((shownSpent / budget) * 100) : 0;
  const tone = budget ? budgetTone(pct) : "on-track";

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageHeader
        title="Budget"
        description="One spending limit per month, with progress as you go."
      />

      {loadError ? <ErrorBanner message={loadError} /> : null}
      {state && state.ok ? (
        <p role="status" className="text-sm font-medium text-primary-hover">
          {state.message}
        </p>
      ) : null}

      {state && !state.ok ? <ErrorBanner message={state.message} /> : null}

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        <section
          aria-label="Budget status"
          className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-ink">
              {formatMonthKey(selectedMonth)}
            </h2>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-44" aria-label="Select month">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {recentMonths(LAST_MONTHS, month).map((value) => (
                  <SelectItem key={value} value={value}>
                    {formatMonthKey(value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {budget === null ? (
            <EmptyState
              title="No budget set for this month"
              description="Set a monthly spending limit to track your progress."
              className="mt-5 border-0 bg-transparent"
            />
          ) : (
            <>
              <div className="mt-6 flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-ink-muted">
                  Budget
                </span>
                <span className="text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] tabular-nums text-ink sm:text-[48px]">
                  {formatCurrency(budget)}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <Metric label="Spent" value={formatCurrency(shownSpent)} />
                <Metric
                  label="Remaining"
                  value={formatCurrency(budget - shownSpent)}
                  tone={tone === "over" ? "text-danger" : undefined}
                />
                <Metric label="Used" value={`${pct}%`} />
              </div>

              <BudgetMeter spent={shownSpent} budget={budget} className="mt-6" />

              <p className="mt-3 text-sm text-ink-muted">
                {tone === "over"
                  ? `You're ${formatCurrency(shownSpent - budget)} over budget this month.`
                  : tone === "warning"
                    ? "You're approaching your limit — keep discretionary spending light."
                    : "You're on track for this month."}
              </p>
            </>
          )}
        </section>

        <section
          aria-label="Set monthly budget"
          className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:col-span-5"
        >
          <h2 className="text-[15px] font-semibold text-ink">
            Set monthly budget
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Applies to {formatMonthKey(selectedMonth)}. Adjust it any time.
          </p>

          <form action={formAction} className="mt-5 flex flex-col gap-4">
            <input type="hidden" name="month" value={selectedMonth} />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="budget-amount">Amount</Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-muted"
                >
                  {CURRENCY.symbol}
                </span>
                <Input
                  id="budget-amount"
                  name="amount"
                  inputMode="decimal"
                  placeholder="0.00"
                  className="pl-7"
                  value={amountInput}
                  onChange={(event) => setAmountInput(event.target.value)}
                  aria-invalid={Boolean(state && !state.ok)}
                  aria-describedby={state && !state.ok ? "budget-error" : undefined}
                />
              </div>
              {state && !state.ok ? (
                <p id="budget-error" className="text-[13px] text-danger">
                  {state.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" disabled={pending}>
              {budget === null ? (
                <>
                  <Check aria-hidden="true" />
                  {pending ? "Saving…" : "Set budget"}
                </>
              ) : (
                <>
                  <Pencil aria-hidden="true" />
                  {pending ? "Saving…" : "Update budget"}
                </>
              )}
            </Button>
          </form>

          <Separator className="my-5" />

          <div className="flex flex-col gap-1 text-sm">
            <span className="text-ink-muted">This month’s transactions</span>
            <span className="font-medium text-ink">
              {transactionCount} recent · {formatCurrency(shownSpent)} spent
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] font-medium text-ink-muted">{label}</span>
      <span
        className={`text-lg font-semibold tracking-[-0.02em] tabular-nums ${tone ?? "text-ink"}`}
      >
        {value}
      </span>
    </div>
  );
}

"use client";

import { useState, type FormEvent, type RefObject } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/shared/error-banner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  CATEGORIES_BY_TYPE,
  type TransactionType,
} from "@/lib/constants/categories";
import type { Transaction } from "@/lib/types";
import { CURRENCY, todayISO } from "@/lib/utils";

/** What the form produces before the data layer assigns ids/timestamps. */
export type NewTransaction = Omit<Transaction, "id" | "user_id" | "created_at">;

interface AddTransactionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Saves the draft. Resolves `true` only when the row is stored — the sheet
   * stays open (with `error` shown) otherwise, so a network failure is never
   * silent (checklist item 14).
   */
  onAdd: (transaction: NewTransaction) => Promise<boolean>;
  /** Save failure to show inside the sheet while it is open. */
  error?: string | null;
  /**
   * Button that opened the sheet. The sheet is controlled from outside with
   * no <SheetTrigger> in the tree, so Radix has no trigger ref to restore
   * focus to on close — we return it here instead (WCAG 2.4.3).
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function AddTransactionSheet({
  open,
  onOpenChange,
  onAdd,
  error,
  returnFocusRef,
}: AddTransactionSheetProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<string>(
    CATEGORIES_BY_TYPE.expense[0],
  );
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({});
  const [saving, setSaving] = useState(false);

  function switchType(next: TransactionType) {
    setType(next);
    setCategory(CATEGORIES_BY_TYPE[next][0]);
  }

  function reset() {
    setType("expense");
    setCategory(CATEGORIES_BY_TYPE.expense[0]);
    setAmount("");
    setDate(todayISO());
    setDescription("");
    setErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return; // guard against double-submit while a save is in flight

    // Server-side validation is added in Phase 4 (Rules.md §9) — this is UX only.
    const nextErrors: typeof errors = {};
    const value = amount.trim();
    if (!value || !AMOUNT_PATTERN.test(value) || Number(value) <= 0) {
      nextErrors.amount = "Enter an amount greater than 0 (max 2 decimals).";
    }
    if (!date) {
      nextErrors.date = "Choose a date.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const saved = await onAdd({
        type,
        category,
        amount: Number(value),
        transaction_date: date,
        description: description.trim() || null,
      });
      // Only close on success — on failure the sheet stays open so the error
      // banner (and the entered values) remain visible for a retry.
      if (saved) {
        reset();
        onOpenChange(false);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="gap-0 p-0"
        onCloseAutoFocus={(event) => {
          // Skip Radix's default (focus a trigger we don't have) and put focus
          // back on the button that opened the sheet.
          event.preventDefault();
          const fallback = document.querySelector<HTMLElement>(
            "[data-add-transaction]",
          );
          (returnFocusRef?.current ?? fallback)?.focus();
        }}
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>Add transaction</SheetTitle>
          <SheetDescription>
            Record income or an expense in a few seconds.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        >
          <div className="flex flex-col gap-4 p-4">
            {error ? <ErrorBanner message={error} /> : null}
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-ink-muted">
                Type
              </span>
              <div
                role="group"
                aria-label="Transaction type"
                className="grid grid-cols-2 gap-1 rounded-md bg-surface-muted p-1"
              >
                {(["income", "expense"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={type === value}
                    onClick={() => switchType(value)}
                    className={cn(
                      "min-h-11 rounded-sm px-3 py-2 text-sm font-medium transition-colors sm:min-h-10",
                      type === value
                        ? "bg-card text-ink shadow-sm"
                        : "text-ink-muted hover:text-ink",
                    )}
                  >
                    {value === "income" ? "Income" : "Expense"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tx-amount">Amount</Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-muted"
                >
                  {CURRENCY.symbol}
                </span>
                <Input
                  id="tx-amount"
                  inputMode="decimal"
                  placeholder="0.00"
                  className="pl-7"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? "tx-amount-error" : undefined}
                />
              </div>
              {errors.amount ? (
                <p id="tx-amount-error" className="text-[13px] text-danger">
                  {errors.amount}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tx-category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="tx-category" className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES_BY_TYPE[type].map((value) => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tx-date">Date</Label>
              <Input
                id="tx-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? "tx-date-error" : undefined}
              />
              {errors.date ? (
                <p id="tx-date-error" className="text-[13px] text-danger">
                  {errors.date}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tx-description">Description</Label>
              <Input
                id="tx-description"
                placeholder="e.g. Weekly groceries"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <p className="text-[13px] text-ink-muted">Optional.</p>
            </div>
          </div>

          <div className="mt-auto flex justify-end gap-2 border-t border-border bg-card p-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              Add transaction
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

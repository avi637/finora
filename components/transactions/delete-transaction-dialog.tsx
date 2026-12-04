"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/shared/error-banner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface DeleteTransactionDialogProps {
  /** The row being deleted, or null when the dialog is closed. */
  transaction: Transaction | null;
  onCancel: () => void;
  onConfirm: () => void;
  /** Save failure to show inside the dialog while it is open. */
  error?: string | null;
}

/** Deletion always requires confirmation (Design.md §10). */
export function DeleteTransactionDialog({
  transaction,
  onCancel,
  onConfirm,
  error,
}: DeleteTransactionDialogProps) {
  // onCloseAutoFocus runs after the close, when `transaction` is already null
  // — remember which row was open so focus can return to it. Store the id
  // (not the node) and re-query at close time so a stale/detached button
  // can never swallow the focus call.
  const lastRowIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (transaction) lastRowIdRef.current = transaction.id;
  }, [transaction]);

  return (
    <Dialog
      open={transaction !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent
        className="rounded-[var(--radius-2xl)] sm:max-w-sm"
        onCloseAutoFocus={(event) => {
          // Controlled dialog with no <DialogTrigger>: skip Radix's default
          // (focus a trigger we don't have) and return focus to the row's
          // Actions button — or the Add button if that row is gone (deleted).
          event.preventDefault();
          const rowButton = lastRowIdRef.current
            ? document.querySelector<HTMLElement>(
                `[data-transaction-id="${lastRowIdRef.current}"]`,
              )
            : null;
          const fallback = document.querySelector<HTMLElement>(
            "[data-add-transaction]",
          );
          (rowButton ?? fallback)?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Delete this transaction?</DialogTitle>
          <DialogDescription>
            {transaction
              ? `${transaction.description ?? transaction.category} · ${formatCurrency(transaction.amount)} on ${formatDate(transaction.transaction_date)}. `
              : ""}
            This can’t be undone.
          </DialogDescription>
        </DialogHeader>
        {error ? <ErrorBanner message={error} /> : null}
        <DialogFooter className="gap-2 sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { AddTransactionSheet } from "@/components/transactions/add-transaction-sheet";
import {
  DeleteTransactionDialog,
} from "@/components/transactions/delete-transaction-dialog";
import { TransactionList } from "@/components/transactions/transaction-list";
import { ErrorBanner } from "@/components/shared/error-banner";
import { EmptyState } from "@/components/shared/empty-state";
import {
  addTransactionAction,
  deleteTransactionAction,
} from "@/app/actions/transactions";
import { CATEGORIES_BY_TYPE } from "@/lib/constants/categories";
import type { TransactionFilters } from "@/lib/supabase/queries";
import type { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const PAGE_SIZE = 15;
const ALL = "all";

type TransactionsViewProps = {
  transactions: Transaction[];
  filters: TransactionFilters;
  categories: string[];
  loadError: string | null;
};

/**
 * Interactive transactions screen. Receives server-rendered rows and calls
 * Server Actions for writes (Rules.md §3). Filters live in the URL so the
 * Server Component owns the query (4.7).
 */
export function TransactionsView({
  transactions,
  filters,
  categories,
  loadError,
}: TransactionsViewProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Which "Add transaction" button opened the sheet — focus returns there on close.
  const addTriggerRef = useRef<HTMLElement | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const categoryOptions =
    filters.type === "income" || filters.type === "expense"
      ? [...CATEGORIES_BY_TYPE[filters.type]]
      : categories.length > 0
        ? categories
        : // Deduped: "Other" exists in both income and expense lists — a plain
          // concat gave React a duplicate key (and showed "Other" twice).
          [...new Set([...CATEGORIES_BY_TYPE.income, ...CATEGORIES_BY_TYPE.expense])];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return transactions;
    return transactions.filter(
      (t) =>
        (t.description ?? "").toLowerCase().includes(term) ||
        t.category.toLowerCase().includes(term) ||
        String(t.amount).includes(term),
    );
  }, [transactions, search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const incomeSum = filtered
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenseSum = filtered
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  /** Push a filter change into the URL → new Server Component render. */
  function setFilter(key: string, value: string) {
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.category) params.set("category", filters.category);
    if (filters.dateFrom) params.set("from", filters.dateFrom);
    if (filters.dateTo) params.set("to", filters.dateTo);
    if (value === ALL) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    setPage(1);
    startTransition(() => {
      router.replace(`/transactions${params.size ? `?${params}` : ""}`);
    });
  }

  function clearFilters() {
    setSearch("");
    setPage(1);
    startTransition(() => router.replace("/transactions"));
  }

  function exportCsv() {
    const header = ["date", "type", "category", "amount", "description"];
    const lines = filtered.map((t) =>
      [
        t.transaction_date,
        t.type,
        t.category,
        t.amount.toFixed(2),
        (t.description ?? "").replaceAll('"', '""'),
      ]
        .map((cell) => `"${cell}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "finora-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleAdd(
    draft: Omit<Transaction, "id" | "user_id" | "created_at">,
  ): Promise<boolean> {
    setActionError(null);
    const formData = new FormData();
    formData.set("type", draft.type);
    formData.set("category", draft.category);
    formData.set("amount", String(draft.amount));
    formData.set("transaction_date", draft.transaction_date);
    if (draft.description) formData.set("description", draft.description);

    try {
      const result = await addTransactionAction(null, formData);
      if (!result?.ok) {
        setActionError(result?.message ?? "Could not add the transaction.");
        // Notification on top of the inline banner when the expense would
        // exceed income — the user must see why the add was refused.
        if (result?.code === "expense-over-income") {
          toast.error(result.message);
        }
        return false;
      }
      toast.success(result.message);
      startTransition(() => router.refresh());
      return true;
    } catch {
      // Offline / network failure: never fail silently (checklist item 14).
      setActionError(
        "Couldn't save the transaction — check your connection and try again.",
      );
      return false;
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    setActionError(null);
    try {
      const result = await deleteTransactionAction(pendingDelete.id);
      if (!result.ok) {
        setActionError(result.message);
        return;
      }
      setPendingDelete(null);
      toast.success(result.message);
      startTransition(() => router.refresh());
    } catch {
      setActionError(
        "Couldn't delete the transaction — check your connection and try again.",
      );
    }
  }

  const hasFilters =
    Boolean(filters.type) ||
    Boolean(filters.category) ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    Boolean(search);

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageHeader
        title="Transactions"
        description="Every income and expense, newest first."
        action={
          <>
            <Button
              variant="outline"
              onClick={exportCsv}
              disabled={filtered.length === 0}
            >
              <Download aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
            <Button
              data-add-transaction
              onClick={(event) => {
                addTriggerRef.current = event.currentTarget;
                setActionError(null); // don't show a stale error from a previous action
                setSheetOpen(true);
              }}
            >
              <Plus aria-hidden="true" />
              Add transaction
            </Button>
          </>
        }
      />

      {loadError ? <ErrorBanner message={loadError} /> : null}
      {/* While a sheet/dialog is open it shows the error itself (Radix hides
          the page from screen readers behind the overlay) — only surface the
          page-level banner when no overlay is up. */}
      {actionError && !sheetOpen && !pendingDelete ? (
        <ErrorBanner message={actionError} />
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          type="search"
          placeholder="Search description, category, amount…"
          aria-label="Search transactions"
          className="sm:max-w-xs"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Select
            value={filters.type ?? ALL}
            onValueChange={(value) => setFilter("type", value)}
          >
            <SelectTrigger className="w-36" aria-label="Filter by type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All types</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.category ?? ALL}
            onValueChange={(value) => setFilter("category", value)}
          >
            <SelectTrigger className="w-40" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {categoryOptions.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button variant="ghost" onClick={clearFilters} disabled={pending}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
        <span className="text-ink-muted">
          {filtered.length} transaction{filtered.length === 1 ? "" : "s"}
          {pending ? " (loading…)" : ""}
        </span>
        <span className="tabular-nums text-ink-muted">
          Income{" "}
          <span className="font-medium text-primary-hover">
            +{formatCurrency(incomeSum)}
          </span>
        </span>
        <span className="tabular-nums text-ink-muted">
          Expenses{" "}
          <span className="font-medium text-ink">
            −{formatCurrency(expenseSum)}
          </span>
        </span>
      </div>

      {transactions.length === 0 && !loadError ? (
        <EmptyState
          title="No transactions yet"
          description="Add your first income or expense to start tracking your money."
          action={
            <Button
              data-add-transaction
              onClick={(event) => {
                addTriggerRef.current = event.currentTarget;
                setActionError(null); // don't show a stale error from a previous action
                setSheetOpen(true);
              }}
            >
              <Plus aria-hidden="true" /> Add transaction
            </Button>
          }
        />
      ) : (
        <TransactionList
          transactions={visible}
          onEdit={() => {
            // Editing is out of scope for the MVP (PRD §12).
          }}
          onDelete={(transaction) => {
            setActionError(null); // don't show a stale error from a previous action
            setPendingDelete(transaction);
          }}
          footer={
            filtered.length > PAGE_SIZE ? (
              <div className="flex items-center justify-between gap-3 text-sm text-ink-muted">
                <span>
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                  {filtered.length}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === pageCount}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null
          }
        />
      )}

      <AddTransactionSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onAdd={handleAdd}
        error={actionError}
        returnFocusRef={addTriggerRef}
      />

      <DeleteTransactionDialog
        transaction={pendingDelete}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        error={actionError}
      />
    </div>
  );
}

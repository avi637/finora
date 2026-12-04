"use client";

import { ArrowDownLeft, ArrowUpRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "cn";
import type { Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  /** Rendered under the table — pagination or "showing X of Y". */
  footer?: React.ReactNode;
}

/** Desktop table / stacked rows on mobile (Design.md §7, no horizontal scroll). */
export function TransactionList({
  transactions,
  onEdit,
  onDelete,
  footer,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        title="No transactions match your filters"
        description="Try a different search term, or add a new transaction."
      />
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      {/* Desktop */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-12 pr-5">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t) => {
              const income = t.type === "income";
              return (
                <TableRow key={t.id}>
                  <TableCell className="pl-5 whitespace-nowrap text-ink-muted tabular-nums">
                    {formatDate(t.transaction_date)}
                  </TableCell>
                  <TableCell className="max-w-[260px] font-medium text-ink">
                    <span className="block truncate">
                      {t.description ?? (income ? "Income" : "Expense")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{t.category}</Badge>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-medium whitespace-nowrap tabular-nums",
                      income ? "text-primary-hover" : "text-ink",
                    )}
                  >
                    {income ? "+" : "−"}
                    {formatCurrency(t.amount)}
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <RowMenu transaction={t} onEdit={onEdit} onDelete={onDelete} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile: stacked rows */}
      <ul className="divide-y divide-border md:hidden">
        {transactions.map((t) => {
          const income = t.type === "income";
          return (
            <li key={t.id} className="flex items-start gap-3 p-4">
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md",
                  income
                    ? "bg-primary-tint text-primary-hover"
                    : "bg-surface-muted text-ink-muted",
                )}
              >
                {income ? (
                  <ArrowDownLeft className="size-4" />
                ) : (
                  <ArrowUpRight className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-medium text-ink">
                    {t.description ?? (income ? "Income" : "Expense")}
                  </p>
                  <span
                    className={cn(
                      "shrink-0 text-sm font-medium tabular-nums",
                      income ? "text-primary-hover" : "text-ink",
                    )}
                  >
                    {income ? "+" : "−"}
                    {formatCurrency(t.amount)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {t.category} · {formatDate(t.transaction_date)}
                </p>
              </div>
              <RowMenu transaction={t} onEdit={onEdit} onDelete={onDelete} />
            </li>
          );
        })}
      </ul>

      {footer ? (
        <div className="border-t border-border px-5 py-3">{footer}</div>
      ) : null}
    </div>
  );
}

function RowMenu({
  transaction,
  onEdit,
  onDelete,
}: {
  transaction: Transaction;
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Actions for ${transaction.description ?? transaction.category}`}
          data-transaction-id={transaction.id}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onEdit(transaction)}>
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={() => onDelete(transaction)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import { getTransactions, type TransactionFilters } from "@/lib/supabase/queries";
import type { Transaction } from "@/lib/types";
import { TransactionsView } from "@/components/transactions/transactions-view";

/** Parse filter params from the URL — the DAL receives typed, validated values. */
function parseFilters(searchParams: {
  type?: string;
  category?: string;
  from?: string;
  to?: string;
}): TransactionFilters {
  const filters: TransactionFilters = {};
  if (searchParams.type === "income" || searchParams.type === "expense") {
    filters.type = searchParams.type;
  }
  if (searchParams.category) filters.category = searchParams.category;
  if (searchParams.from && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.from)) {
    filters.dateFrom = searchParams.from;
  }
  if (searchParams.to && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.to)) {
    filters.dateTo = searchParams.to;
  }
  return filters;
}

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Server Component: primary data comes from the DAL, never client-side fetch
 * (Rules.md §3). Session is verified by the DAL — no session → /login.
 */
export default async function TransactionsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const filters = parseFilters({
    type: typeof params.type === "string" ? params.type : undefined,
    category: typeof params.category === "string" ? params.category : undefined,
    from: typeof params.from === "string" ? params.from : undefined,
    to: typeof params.to === "string" ? params.to : undefined,
  });

  let transactions: Transaction[] = [];
  let loadError: string | null = null;
  try {
    transactions = await getTransactions(filters);
  } catch (error) {
    console.error("[transactions] load failed:", error);
    loadError =
      error instanceof Error ? error.message : "Could not load transactions.";
  }

  return (
    <TransactionsView
      transactions={transactions}
      filters={filters}
      categories={[...new Set(transactions.map((t) => t.category))].sort()}
      loadError={loadError}
    />
  );
}

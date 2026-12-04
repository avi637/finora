"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatCurrencyCompact } from "@/lib/utils";

interface SpendingChartProps {
  data: { category: string; amount: number }[];
  period: string;
}

/** Horizontal bars so long category names stay readable at every width (Design.md §2). */
export function SpendingChart({ data, period }: SpendingChartProps) {
  return (
    <section
      aria-label="Spending by category"
      className="flex h-full flex-col rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink">
          Spending by category
        </h2>
        <span className="text-[13px] text-ink-muted">{period}</span>
      </div>

      {data.length === 0 ? (
        <EmptyState
          title="No spending yet this month"
          description="Expenses you add will be grouped by category here."
          className="flex-1 border-0 bg-transparent"
        />
      ) : (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 0, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="var(--border)" />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                width={58}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickFormatter={(value) => formatCurrencyCompact(Number(value))}
              />
              <YAxis
                type="category"
                dataKey="category"
                tickLine={false}
                axisLine={false}
                width={78}
                interval={0}
                tick={{ fill: "var(--ink-muted)", fontSize: 12 }}
                tickFormatter={(value: string) =>
                  value.length > 10 ? `${value.slice(0, 9)}…` : value
                }
              />
              <Tooltip
                cursor={{ fill: "var(--surface-muted)" }}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  boxShadow: "var(--shadow-sm)",
                  fontSize: "13px",
                }}
                labelStyle={{ color: "var(--ink)", fontWeight: 500 }}
                formatter={(value) => [formatCurrency(Number(value)), "Spent"]}
              />
              <Bar
                dataKey="amount"
                fill="var(--chart-1)"
                radius={[0, 4, 4, 0]}
                barSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

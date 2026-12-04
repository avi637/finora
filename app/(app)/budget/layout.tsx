import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Budget" };

export default function BudgetLayout({ children }: { children: ReactNode }) {
  return children;
}

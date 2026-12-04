import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "AI Advisor" };

export default function AdvisorLayout({ children }: { children: ReactNode }) {
  return children;
}

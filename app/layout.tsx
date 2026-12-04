import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Finora — Your Money. Your Clarity.",
    template: "%s · Finora",
  },
  description:
    "Finora is a personal finance dashboard with an AI financial advisor. Track income, expenses, and your monthly budget in one clean place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        {/* Toast host — `toast.success()` calls render here (Design.md §8). */}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}

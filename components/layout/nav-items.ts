import {
  ArrowLeftRight,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Target,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** The five sections of Finora, in sidebar order (PRD §7). */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/budget", label: "Budget", icon: Target },
  { href: "/advisor", label: "AI Advisor", icon: MessageSquareText },
  { href: "/settings", label: "Settings", icon: Settings },
];

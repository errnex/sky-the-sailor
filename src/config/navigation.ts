import { BarChart3, Bot, CircleDollarSign, Compass, Handshake, ShieldCheck, Table2 } from "lucide-react";

export const navigationItems = [
  {
    href: "/portfolio",
    label: "Portfolio",
    icon: CircleDollarSign
  },
  {
    href: "/sailor-agent",
    label: "Sailor Agent",
    icon: Bot
  },
  {
    href: "/wallet-transactions",
    label: "Wallet Transactions",
    icon: Table2
  },
  {
    href: "/wallet-score",
    label: "Wallet Score",
    icon: BarChart3
  },
  {
    href: "/security-risk",
    label: "Security & Risk",
    icon: ShieldCheck
  },
  {
    href: "/wallet-journey",
    label: "Wallet Journey",
    icon: Compass
  },
  {
    href: "/contribution",
    label: "Contribution",
    icon: Handshake
  }
] as const;
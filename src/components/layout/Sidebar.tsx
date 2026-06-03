"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor } from "lucide-react";
import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/cn";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-r border-stone-200 bg-stone-950 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-64">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-white/10 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-stone-950">
            <Anchor className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">Sailor</div>
            <div className="text-xs text-stone-300">Wallet Command Center</div>
          </div>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 py-3 lg:flex-col lg:overflow-visible">
          {navigationItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href as any}
                prefetch={false}
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium text-stone-300",
                  "hover:bg-white/10 hover:text-white",
                  active && "bg-white text-stone-950 hover:bg-white hover:text-stone-950"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

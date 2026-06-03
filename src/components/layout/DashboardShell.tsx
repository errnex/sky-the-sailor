"use client";

import { AppHeader } from "@/components/layout/AppHeader";
import { AuthGate } from "@/components/layout/AuthGate";
import { Sidebar } from "@/components/layout/Sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <div className="min-h-screen lg:pl-64">
        <Sidebar />
        <div className="min-h-screen">
          <AppHeader />
          <main className="px-4 py-5 sm:px-6">{children}</main>
        </div>
      </div>
    </AuthGate>
  );
}

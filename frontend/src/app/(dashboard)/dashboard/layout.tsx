/**
 * Dashboard layout wrapper.
 * Features:
 * - Protected route wrapper
 * - Responsive sidebar navigation
 * - Mobile burger menu
 * - Main content area
 */

import { ReactNode } from "react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { WorkspaceProvider } from "@/lib/workspace/workspace-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <WorkspaceProvider>
        <div className="flex h-screen bg-[#0a0a12] text-slate-100">
          <DashboardSidebar />
          <MobileNav />
          <div className="flex min-w-0 flex-1 flex-col">
            <DashboardHeader />
            <main className="flex-1 overflow-y-auto">{children}</main>
          </div>
        </div>
      </WorkspaceProvider>
    </ProtectedRoute>
  );
}

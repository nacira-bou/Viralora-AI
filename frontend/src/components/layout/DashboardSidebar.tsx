"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WorkspaceSelector } from "./WorkspaceSelector";

export const navigationItems = [
  { href: "/dashboard", label: "Dashboard", available: true },
  { href: "/dashboard/projects", label: "Video Projects", available: true },
  { href: "#", label: "Content Studio", available: false },
  { href: "#", label: "AI Ideas", available: false },
  { href: "#", label: "Content Calendar", available: false },
  { href: "#", label: "Trend Discovery", available: false },
  { href: "/dashboard/settings", label: "Settings", available: true },
] as const;

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-white/8 bg-[#0e0e18] md:flex">
      <div className="border-b border-white/8 p-6">
        <Link href="/dashboard" className="text-xl font-bold tracking-tight text-white">
          VIRALORA <span className="text-violet-400">AI</span>
        </Link>
        <p className="mt-1 text-xs text-white/35">Creative studio</p>
      </div>

      <div className="border-b border-white/8 px-4 py-4">
        <WorkspaceSelector />
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 overflow-y-auto p-4">
        {navigationItems.map((item) => {
          const active =
            item.available &&
            (item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href));
          if (!item.available) {
            return (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-white/35"
              >
                <span>{item.label}</span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                  Soon
                </span>
              </div>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-violet-500/15 text-violet-200"
                  : "text-white/55 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/8 p-4 text-xs text-white/30">
        Phase 1C foundation
      </div>
    </aside>
  );
}

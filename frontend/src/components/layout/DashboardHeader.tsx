"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";

export function DashboardHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      router.replace("/login");
    } catch (caught) {
      setLogoutError(
        getApiErrorMessage(caught, "Logout failed. Your session may still be active."),
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/8 bg-[#0d0d16]/95 px-4 pl-16 md:px-6 md:pl-6">
      <div>
        <p className="text-xs text-white/35">Viralora workspace</p>
        <p className="text-sm font-medium text-white/80">Creative command center</p>
      </div>
      <div className="flex items-center gap-3">
        <div
          className="relative rounded-full border border-white/10 px-3 py-2 text-xs text-white/45"
          aria-label="No notifications"
        >
          0
        </div>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1.5 pr-3 text-left transition hover:bg-white/8"
            aria-expanded={menuOpen}
            aria-controls="profile-menu"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-xs font-bold text-violet-200">
              {(user?.first_name?.[0] ?? user?.email[0] ?? "V").toUpperCase()}
            </span>
            <span className="hidden sm:block">
              <span className="block max-w-32 truncate text-sm font-medium text-white">
                {user?.full_name || "Account"}
              </span>
              <span className="block max-w-32 truncate text-[11px] text-white/40">
                {user?.email}
              </span>
            </span>
          </button>
          {menuOpen && (
            <div id="profile-menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-white/10 bg-[#151522] p-2 shadow-2xl">
              <div className="border-b border-white/8 px-3 py-2">
                <p className="truncate text-sm font-semibold text-white">{user?.full_name}</p>
                <p className="truncate text-xs text-white/45">{user?.email}</p>
              </div>
              <Link
                href="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
                className="mt-1 block rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
              >
                Profile
              </Link>
              <Link
                href="/dashboard/settings"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
              >
                Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50"
              >
                {isLoggingOut ? "Signing out..." : "Sign out"}
              </button>
              {logoutError && (
                <p role="alert" className="px-3 py-2 text-xs text-red-300">
                  {logoutError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

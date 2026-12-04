"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigationItems } from "./DashboardSidebar";
import { WorkspaceSelector } from "./WorkspaceSelector";

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  function closeMenu() {
    setIsOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }

  useEffect(() => {
    if (!isOpen) return;
    panelRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled]), input:not([disabled])",
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg border border-white/10 bg-[#151522] p-2 text-white md:hidden"
        aria-label="Open navigation"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
      >
        <span className="block h-0.5 w-5 bg-current" />
        <span className="mt-1.5 block h-0.5 w-5 bg-current" />
        <span className="mt-1.5 block h-0.5 w-5 bg-current" />
      </button>

      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/65 md:hidden"
          onClick={closeMenu}
          aria-label="Close navigation"
        />
      )}

      <aside
        id="mobile-navigation"
        ref={panelRef}
        tabIndex={-1}
        aria-label="Mobile navigation"
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen ? "true" : undefined}
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0e0e18] transition-transform md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/8 p-5">
          <Link href="/dashboard" onClick={closeMenu} className="font-bold text-white">
            VIRALORA <span className="text-violet-400">AI</span>
          </Link>
          <button type="button" onClick={closeMenu} className="rounded p-2 text-white/60" aria-label="Close navigation">
            ×
          </button>
        </div>
        <div className="border-b border-white/8 p-4">
          <WorkspaceSelector />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navigationItems.map((item) =>
            item.available ? (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                aria-current={pathname === item.href ? "page" : undefined}
                className="block rounded-lg px-3 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </Link>
            ) : (
              <div key={item.label} className="flex justify-between px-3 py-3 text-sm text-white/30">
                <span>{item.label}</span>
                <span className="text-[10px] uppercase tracking-wider">Soon</span>
              </div>
            ),
          )}
        </nav>
      </aside>
    </>
  );
}

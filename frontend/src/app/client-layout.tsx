/**
 * Client-side layout wrapper for AuthProvider, Header, and Footer.
 * This wrapper is separate from the root layout to avoid hydration mismatches.
 * 
 * By keeping client components in a separate tree, we ensure:
 * - SSR renders minimal static content
 * - Client initialization happens after hydration completes
 * - Browser extensions don't interfere with HTML matching
 * 
 * IMPORTANT: We use suppressHydrationWarning to prevent spurious warnings
 * when the auth state initializes asynchronously.
 */

"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/lib/auth/auth-provider";

export interface ClientLayoutProps {
  children: ReactNode;
}

export function ClientLayout({ children }: ClientLayoutProps) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <div suppressHydrationWarning>
      <AuthProvider>
        {!isDashboard && <Header />}
        <main className="flex flex-1 flex-col">{children}</main>
        {!isDashboard && <Footer />}
      </AuthProvider>
    </div>
  );
}


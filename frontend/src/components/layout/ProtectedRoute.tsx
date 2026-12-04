"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, error, initialize } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      const query = window.location.search;
      const destination = `${pathname}${query}`;
      router.replace(`/login?next=${encodeURIComponent(destination)}`);
    }
  }, [pathname, router, status]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a12]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
          <p className="mt-4 text-sm text-white/45">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a12] p-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold text-white">Session verification failed</h1>
          <p className="mt-3 text-sm text-white/50">{error ?? "Please try again."}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => void initialize()} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white">
              Try again
            </button>
            <button onClick={() => router.replace("/login")} className="rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-white/70">
              Sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

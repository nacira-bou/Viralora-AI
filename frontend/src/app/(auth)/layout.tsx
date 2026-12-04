/**
 * Auth layout wrapper for login and registration pages.
 * Features:
 * - Centered auth page layout
 * - No header/footer (clean auth experience)
 * - Responsive design
 */

import { ReactNode } from "react";
import { AuthRoute } from "@/lib/auth/auth-route";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthRoute>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.2),_transparent_42%)] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#11111d]/90 p-6 shadow-2xl sm:p-8">
          {children}
        </div>
      </div>
    </AuthRoute>
  );
}

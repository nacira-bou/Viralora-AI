/**
 * Authentication context for VIRALORA AI.
 * 
 * This context manages:
 * - Current authenticated user
 * - Loading state
 * - Authentication errors
 * - Session initialization
 * - Logout
 * 
 * The user data is retrieved from the backend and kept in React state.
 * JWT tokens are managed entirely by HttpOnly cookies (not accessible to JavaScript).
 */

import { createContext, useContext } from "react";
import { User } from "@/types/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

export interface AuthContextType {
  status: AuthStatus;
  user: User | null;
  error: string | null;
  initialize: () => Promise<boolean>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

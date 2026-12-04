/**
 * Authentication hooks for VIRALORA AI.
 * 
 * These hooks provide convenient access to authentication state
 * and utilities throughout the application.
 */

"use client";

import { useAuth } from "@/lib/auth/auth-context";

/**
 * Hook to check if the user is authenticated.
 */
export function useIsAuthenticated(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/**
 * Hook to check if authentication is loading.
 */
export function useIsLoading(): boolean {
  const { status } = useAuth();
  return status === "loading";
}

/**
 * Hook to get the current user.
 */
export function useCurrentUser() {
  const { user } = useAuth();
  return user;
}

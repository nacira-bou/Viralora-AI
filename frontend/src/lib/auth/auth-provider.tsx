/**
 * Authentication provider component for VIRALORA AI.
 * 
 * This provider:
 * - Initializes authentication on app load
 * - Manages current user state
 * - Handles session restoration after page refresh
 * - Provides logout functionality
 * - Manages authentication errors
 * 
 * SECURITY NOTES:
 * - JWT tokens are never accessed or stored in JavaScript
 * - User data is retrieved from /auth/me/ endpoint
 * - Cookies are managed entirely by the browser
 * - Session state is React-based, not persistent
 */

/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useCallback, useEffect, useState } from "react";
import { User } from "@/types/auth";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { csrfManager } from "@/lib/api/csrf";
import { AuthContext, AuthStatus } from "./auth-context";

export interface AuthProviderProps {
  children: React.ReactNode;
}

function isMissingSession(caught: unknown) {
  return (
    caught instanceof ApiError &&
    (caught.status === 401 || caught.status === 403)
  );
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Initialize authentication on component mount.
   * This checks if a valid session exists (by attempting to fetch current user).
   */
  const initialize = useCallback(async (): Promise<boolean> => {
    setStatus("loading");
    setError(null);

    try {
      await csrfManager.getToken();
      const currentUser = await authApi.getCurrentUser();
      setUser(currentUser);
      setStatus("authenticated");
      return true;
    } catch (initialError) {
      if (isMissingSession(initialError)) {
        try {
          await authApi.refresh();
          const currentUser = await authApi.getCurrentUser();
          setUser(currentUser);
          setStatus("authenticated");
          return true;
        } catch (refreshError) {
          if (
            !isMissingSession(refreshError)
          ) {
            setError(
              "We could not restore your session. Please try again or sign in.",
            );
            setStatus("error");
            return false;
          }
        }
      } else if (initialError instanceof ApiError && initialError.status === 0) {
        setError(initialError.message);
        setStatus("error");
        return false;
      } else if (!isMissingSession(initialError)) {
        setError("Authentication could not be verified. Please try again.");
        setStatus("error");
        return false;
      }

      setUser(null);
      setStatus("unauthenticated");
      return false;
    }
  }, []);

  /**
   * Logout the user.
   * This:
   * 1. Calls the backend logout endpoint
   * 2. Clears cookies and blacklists refresh token
   * 3. Clears local auth state
   */
  const logout = async () => {
    await authApi.logout();
    csrfManager.clear();
    setUser(null);
    setStatus("unauthenticated");
    setError(null);
  };

  /**
   * Run initialization on component mount.
   * This restores the session after a page refresh or navigation.
   */
  useEffect(() => {
    initialize().catch(console.error);
  }, [initialize]);

  useEffect(() => {
    function handleExpiredSession() {
      csrfManager.clear();
      setUser(null);
      setError("Your session expired. Please sign in again.");
      setStatus("unauthenticated");
    }
    window.addEventListener("viralora:session-expired", handleExpiredSession);
    return () =>
      window.removeEventListener("viralora:session-expired", handleExpiredSession);
  }, []);

  const value = {
    status,
    user,
    error,
    initialize,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Authentication API helpers for VIRALORA AI.
 * 
 * These helpers provide a simple, type-safe interface
 * for all authentication-related API calls.
 */

import { api } from "./client";
import {
  AuthResponse,
  CSRFTokenResponse,
  LogoutResponse,
  TokenRefreshResponse,
  User,
} from "@/types/auth";

export const authApi = {
  /**
   * Register a new user.
   */
  register: async (data: {
    email: string;
    password: string;
    password_confirm: string;
    first_name: string;
    last_name: string;
  }): Promise<AuthResponse> => api.post("/auth/register/", data),

  /**
   * Login with email and password.
   * Sets HttpOnly access and refresh cookies.
   */
  login: async (data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> => api.post("/auth/login/", data),

  /**
   * Logout the current user.
   * Clears authentication cookies and blacklists refresh token.
   */
  logout: async (): Promise<LogoutResponse> =>
    api.post("/auth/logout/", undefined),

  /**
   * Refresh the access token using the refresh token from cookies.
   */
  refresh: async (): Promise<TokenRefreshResponse> =>
    api.post("/auth/refresh/", undefined),

  /**
   * Get a CSRF token for protecting requests.
   */
  getCsrfToken: async (): Promise<CSRFTokenResponse> =>
    api.get("/auth/csrf-token/"),

  /**
   * Get the current authenticated user.
   */
  getCurrentUser: async (): Promise<User> => api.get("/auth/me/"),

  /**
   * Update the current user's profile.
   */
  updateProfile: async (data: {
    first_name?: string;
    last_name?: string;
  }): Promise<User> => api.patch("/auth/me/", data),

  requestPasswordReset: async (
    email: string,
  ): Promise<{ message: string; email_delivery_mode?: "console" | "smtp" }> =>
    api.post("/auth/password-reset/", { email }),

  confirmPasswordReset: async (data: {
    uid: string;
    token: string;
    password: string;
    password_confirm: string;
  }): Promise<{ message: string }> =>
    api.post("/auth/password-reset/confirm/", data),

  requestEmailVerification: async (
    email: string,
  ): Promise<{ message: string; email_delivery_mode?: "console" | "smtp" }> =>
    api.post("/auth/email-verification/", { email }),

  confirmEmailVerification: async (data: {
    uid: string;
    token: string;
  }): Promise<{ message: string }> =>
    api.post("/auth/email-verification/confirm/", data),
};

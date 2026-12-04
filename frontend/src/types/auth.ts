/**
 * Authentication and user types for VIRALORA AI.
 */

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  message: string;
  verification_required?: boolean;
  email_delivery_mode?: "console" | "smtp";
}

export interface CSRFTokenResponse {
  csrfToken: string;
  message: string;
}

export interface LogoutResponse {
  message: string;
}

export interface TokenRefreshResponse {
  message: string;
}

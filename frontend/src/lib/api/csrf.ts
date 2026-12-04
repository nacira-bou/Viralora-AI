/**
 * CSRF token manager for protecting against cross-site request forgery.
 * 
 * This manager:
 * - Retrieves CSRF tokens from the backend
 * - Stores tokens in memory only
 * - Provides tokens for X-CSRFToken headers
 * - Handles token refresh when needed
 * 
 * SECURITY: Tokens are never persisted to storage.
 */

import { config } from "@/lib/config";

interface CSRFTokenResponse {
  csrfToken: string;
  message: string;
}

class CSRFTokenManager {
  private csrfToken: string | null = null;
  private inFlight: Promise<string> | null = null;
  private lastFetchTime = 0;
  private readonly CACHE_DURATION = 1000 * 60 * 60; // 1 hour

  /**
   * Fetch or retrieve CSRF token from cache.
   * Tokens are cached in memory for efficiency.
   */
  async getToken(forceRefresh = false): Promise<string> {
    const now = Date.now();
    const isCacheValid =
      this.csrfToken &&
      !forceRefresh &&
      now - this.lastFetchTime < this.CACHE_DURATION;

    if (isCacheValid) {
      return this.csrfToken!;
    }

    if (this.inFlight) {
      return this.inFlight;
    }

    this.inFlight = this.fetchToken();
    return this.inFlight;
  }

  /**
   * Force fetch a fresh CSRF token from the backend.
   */
  private async fetchToken(): Promise<string> {
    try {
      let response: Response;
      try {
        response = await fetch(
          `${config.apiUrl}${config.apiPrefix}/auth/csrf-token/`,
          {
            method: "GET",
            headers: { Accept: "application/json" },
            credentials: "include",
          },
        );
      } catch {
        throw new Error(
          "Unable to prepare a secure request. Check your connection and try again.",
        );
      }

      if (!response.ok) {
        throw new Error(
          "Unable to prepare a secure request. Please reload and try again.",
        );
      }

      const data = (await response.json()) as Partial<CSRFTokenResponse>;
      if (typeof data.csrfToken !== "string" || !data.csrfToken) {
        throw new Error("The server returned an invalid CSRF token.");
      }
      this.csrfToken = data.csrfToken;
      this.lastFetchTime = Date.now();

      return this.csrfToken;
    } finally {
      this.inFlight = null;
    }
  }

  /**
   * Clear the cached CSRF token.
   */
  clear(): void {
    this.csrfToken = null;
    this.lastFetchTime = 0;
    this.inFlight = null;
  }
}

export const csrfManager = new CSRFTokenManager();

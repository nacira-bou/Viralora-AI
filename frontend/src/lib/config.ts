/**
 * Public runtime configuration. Only NEXT_PUBLIC_* variables are exposed to
 * the browser; never put secrets in them.
 */
export const config = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Viralora AI",
  apiUrl: (
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:8000"
  ).replace(/\/+$/, ""),
  apiPrefix: "/api/v1",
} as const;

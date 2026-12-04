import { config } from "@/lib/config";
import { csrfManager } from "./csrf";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  baseUrl?: string;
  skipCsrf?: boolean;
  skipSessionRecovery?: boolean;
};

const UNSAFE_METHODS = ["POST", "PUT", "PATCH", "DELETE"];
const AUTH_PATHS = [
  "/auth/login/",
  "/auth/register/",
  "/auth/refresh/",
  "/auth/logout/",
  "/auth/csrf-token/",
];

function isAuthenticationFailure(status: number, data: unknown): boolean {
  if (status !== 401 && status !== 403) return false;
  if (data && typeof data === "object") {
    const detail = String(
      (data as Record<string, unknown>).detail ?? "",
    ).toLowerCase();
    return (
      detail.includes("authentication credentials") ||
      detail.includes("invalid or expired token") ||
      detail.includes("refresh token")
    );
  }
  return false;
}

async function refreshSession(baseUrl: string): Promise<void> {
  const csrfToken = await csrfManager.getToken(true);
  const response = await fetch(`${baseUrl}${config.apiPrefix}/auth/refresh/`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "X-CSRFToken": csrfToken,
    },
    credentials: "include",
  });
  if (!response.ok) {
    throw new ApiError("Your session expired. Please sign in again.", 401);
  }
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (typeof error.body === "string" && error.body.trim()) {
      return error.body;
    }

    if (error.body && typeof error.body === "object") {
      const body = error.body as Record<string, unknown>;
      const message = body.detail ?? body.message;
      if (typeof message === "string" && message.trim()) {
        return message;
      }

      for (const value of Object.values(body)) {
        if (Array.isArray(value) && typeof value[0] === "string") {
          return value[0];
        }
        if (typeof value === "string" && value.trim()) {
          return value;
        }
      }
    }
  }

  return fallback;
}

export async function apiRequest<T>(
  path: string,
  {
    body,
    baseUrl = config.apiUrl,
    headers,
    skipCsrf = false,
    skipSessionRecovery = false,
    ...init
  }: RequestOptions = {},
): Promise<T> {
  const method = (init.method || "GET").toUpperCase();
  const isUnsafeMethod = UNSAFE_METHODS.includes(method);

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
  };

  if (headers) {
    const entries =
      headers instanceof Headers
        ? Array.from(headers.entries())
        : Array.isArray(headers)
          ? headers
          : Object.entries(headers);
    for (const [name, value] of entries) {
      requestHeaders[name] = value;
    }
  }

  if (isUnsafeMethod && !skipCsrf) {
    const csrfToken = await csrfManager.getToken();
    requestHeaders["X-CSRFToken"] = csrfToken;
  }

  const makeRequest = async () => {
    try {
      return await fetch(`${baseUrl}${config.apiPrefix}${path}`, {
        ...init,
        method,
        headers: requestHeaders,
        credentials: "include",
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new ApiError(
        "Unable to reach the Viralora API. Check your connection and try again.",
        0,
      );
    }
  };

  let response: Response;
  try {
    response = await makeRequest();
  } catch (error) {
    throw error;
  }

  let text = await response.text();
  let data: unknown;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }

    if (
      !response.ok &&
      !skipSessionRecovery &&
      !AUTH_PATHS.includes(path) &&
      isAuthenticationFailure(response.status, data)
    ) {
      try {
        await refreshSession(baseUrl);
        const refreshedResponse = await makeRequest();
        const refreshedText = await refreshedResponse.text();
        let refreshedData: unknown;
        if (refreshedText) {
          try {
            refreshedData = JSON.parse(refreshedText);
          } catch {
            refreshedData = refreshedText;
          }
        }
        response = refreshedResponse;
        data = refreshedData;
        text = refreshedText;
      } catch {
        csrfManager.clear();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("viralora:session-expired"));
        }
        throw new ApiError("Your session expired. Please sign in again.", 401, data);
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(
      getApiErrorMessage(
        new ApiError("Request failed", response.status, data),
        `Request failed with status ${response.status}`,
      ),
      response.status,
      data,
    );
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),

  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),

  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),

  delete: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};

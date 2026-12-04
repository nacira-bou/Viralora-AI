import { api, ApiError } from "@/lib/api/client";
import type { HealthResponse } from "@/types/api";

/** The backend answers 503 with the same body shape when degraded. */
export async function getBackendHealth(): Promise<HealthResponse> {
  try {
    return await api.get<HealthResponse>("/health/", { cache: "no-store" });
  } catch (error) {
    if (error instanceof ApiError && error.body) {
      return error.body as HealthResponse;
    }
    throw error;
  }
}

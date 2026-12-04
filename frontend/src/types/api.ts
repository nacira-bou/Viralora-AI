export type ServiceStatus = "ok" | "error";

export interface HealthResponse {
  status: "ok" | "degraded";
  services: {
    database: ServiceStatus;
    redis: ServiceStatus;
  };
}

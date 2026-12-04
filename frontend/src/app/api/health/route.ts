// Liveness probe for the frontend container (used by Docker health checks).
export function GET() {
  return Response.json({ status: "ok" });
}

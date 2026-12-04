"use client";

import { useEffect, useState } from "react";

import { getBackendHealth } from "@/lib/api/health";
import type { HealthResponse } from "@/types/api";

type State =
  | { kind: "loading" }
  | { kind: "ready"; health: HealthResponse }
  | { kind: "unreachable" };

const dot = (ok: boolean) => (ok ? "bg-emerald-400" : "bg-red-400");

export function ApiStatus() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    getBackendHealth()
      .then((health) => {
        if (active) setState({ kind: "ready", health });
      })
      .catch(() => {
        if (active) setState({ kind: "unreachable" });
      });
    return () => {
      active = false;
    };
  }, []);

  const rows =
    state.kind === "ready"
      ? [
          { label: "API", ok: true },
          { label: "Database", ok: state.health.services.database === "ok" },
          { label: "Redis", ok: state.health.services.redis === "ok" },
        ]
      : [{ label: "API", ok: false }];

  return (
    <section
      aria-label="Backend status"
      className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-5"
    >
      <h2 className="text-sm font-semibold text-white/80">System status</h2>
      {state.kind === "loading" ? (
        <p className="mt-3 text-sm text-white/50">Checking backend…</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {rows.map((row) => (
            <li key={row.label} className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${dot(row.ok)}`} />
              <span>{row.label}</span>
              <span className="ml-auto text-white/50">
                {row.ok ? "operational" : "unavailable"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

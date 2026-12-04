"use client";

import { useCallback, useEffect, useState } from "react";
import { ProjectQuery, projectApi } from "@/lib/api/projects";
import { getApiErrorMessage } from "@/lib/api/client";
import { ProjectListResponse } from "@/types/project";

export function useProjects(query: ProjectQuery | null) {
  const [data, setData] = useState<ProjectListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(query));
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const refetch = useCallback(() => setVersion((value) => value + 1), []);
  const queryKey = JSON.stringify(query);

  useEffect(() => {
    const parsedQuery =
      queryKey === "null" ? null : (JSON.parse(queryKey) as ProjectQuery);
    if (!parsedQuery) {
      const timeout = window.setTimeout(() => {
        setData(null);
        setError(null);
        setIsLoading(false);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    let cancelled = false;
    const timeout = window.setTimeout(() => {
      setIsLoading(true);
      setError(null);
      projectApi
        .list(parsedQuery)
        .then((result) => {
          if (!cancelled) setData(result);
        })
        .catch((caught) => {
          if (!cancelled) {
            setData(null);
            setError(getApiErrorMessage(caught, "Failed to load projects. Try again."));
          }
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [queryKey, version]);

  return { data, isLoading, error, refetch };
}

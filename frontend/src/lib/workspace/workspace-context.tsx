"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { workspaceApi } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { CreateWorkspaceInput, Workspace } from "@/types/workspace";

const STORAGE_KEY = "viralora.selected-workspace";

interface WorkspaceContextValue {
  workspaces: Workspace[];
  selectedWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;
  selectWorkspace: (id: string) => void;
  createWorkspace: (data: CreateWorkspaceInput) => Promise<Workspace>;
  refetch: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined,
);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (status !== "authenticated") {
      setWorkspaces([]);
      setSelectedId(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await workspaceApi.listWorkspaces();
      setWorkspaces(result);
      const savedId =
        typeof window === "undefined"
          ? null
          : window.sessionStorage.getItem(STORAGE_KEY);
      const validId =
        (savedId && result.some((workspace) => workspace.id === savedId)
          ? savedId
          : result[0]?.id) ?? null;
      setSelectedId(validId);
      if (validId) {
        window.sessionStorage.setItem(STORAGE_KEY, validId);
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch (caught) {
      setWorkspaces([]);
      setSelectedId(null);
      setError(getApiErrorMessage(caught, "Failed to load workspaces. Try again."));
    } finally {
      setIsLoading(false);
    }
  }, [status]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void refetch(), 0);
    return () => window.clearTimeout(timeout);
  }, [refetch]);

  const selectWorkspace = useCallback(
    (id: string) => {
      if (!workspaces.some((workspace) => workspace.id === id)) {
        throw new Error("That workspace is unavailable.");
      }
      setSelectedId(id);
      window.sessionStorage.setItem(STORAGE_KEY, id);
    },
    [workspaces],
  );

  const createWorkspace = useCallback(
    async (data: CreateWorkspaceInput) => {
      const workspace = await workspaceApi.createWorkspace(data);
      setWorkspaces((current) => [workspace, ...current]);
      setSelectedId(workspace.id);
      window.sessionStorage.setItem(STORAGE_KEY, workspace.id);
      return workspace;
    },
    [],
  );

  const selectedWorkspace = useMemo(
    () =>
      workspaces.find((workspace) => workspace.id === selectedId) ?? null,
    [selectedId, workspaces],
  );

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        selectedWorkspace,
        isLoading,
        error,
        selectWorkspace,
        createWorkspace,
        refetch,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceContext(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspaceContext must be used within WorkspaceProvider");
  }
  return context;
}

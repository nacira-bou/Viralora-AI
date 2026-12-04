"use client";

import { useWorkspaceContext } from "@/lib/workspace/workspace-context";

export function useWorkspaces() {
  const context = useWorkspaceContext();
  return {
    workspaces: context.workspaces,
    isLoading: context.isLoading,
    error: context.error,
    refetch: context.refetch,
  };
}

export function usePrimaryWorkspace() {
  return useWorkspaceContext().selectedWorkspace;
}

export function useSelectWorkspace() {
  return useWorkspaceContext().selectWorkspace;
}

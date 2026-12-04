/**
 * Workspace API helpers for VIRALORA AI.
 * 
 * These helpers provide a simple, type-safe interface
 * for all workspace-related API calls.
 */

import { api } from "./client";
import {
  CreateWorkspaceInput,
  Workspace,
  WorkspaceListResponse,
  WorkspaceMember,
  WorkspaceMembersResponse,
  WorkspaceRole,
} from "@/types/workspace";

export const workspaceApi = {
  /**
   * List all workspaces the current user belongs to.
   */
  listWorkspaces: async (): Promise<WorkspaceListResponse> =>
    api.get("/workspaces/"),

  /**
   * Get a specific workspace by ID.
   */
  getWorkspace: async (id: string): Promise<Workspace> =>
    api.get(`/workspaces/${id}/`),

  /**
   * Get all members of a specific workspace.
   */
  getWorkspaceMembers: async (id: string): Promise<WorkspaceMembersResponse> =>
    api.get(`/workspaces/${id}/memberships/`),

  createWorkspace: async (data: CreateWorkspaceInput): Promise<Workspace> =>
    api.post("/workspaces/", data),

  updateWorkspace: async (
    workspaceId: string,
    data: Partial<CreateWorkspaceInput>,
  ): Promise<Workspace> => api.patch(`/workspaces/${workspaceId}/`, data),

  deleteWorkspace: async (workspaceId: string): Promise<void> =>
    api.delete(`/workspaces/${workspaceId}/`),

  addWorkspaceMember: async (
    workspaceId: string,
    data: { email: string; role: WorkspaceRole },
  ): Promise<WorkspaceMember> =>
    api.post(`/workspaces/${workspaceId}/memberships/`, data),

  updateWorkspaceMember: async (
    workspaceId: string,
    membershipId: string,
    data: { role: WorkspaceRole },
  ): Promise<WorkspaceMember> =>
    api.patch(
      `/workspaces/${workspaceId}/memberships/${membershipId}/`,
      data,
    ),

  removeWorkspaceMember: async (
    workspaceId: string,
    membershipId: string,
  ): Promise<void> =>
    api.delete(
      `/workspaces/${workspaceId}/memberships/${membershipId}/`,
    ),
};

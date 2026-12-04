/**
 * Workspace types for VIRALORA AI.
 */

export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";

export interface WorkspaceMember {
  id: string;
  user: string;
  user_email: string;
  user_name: string;
  role: WorkspaceRole;
  joined_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string;
  owner: string;
  owner_name: string;
  memberships: WorkspaceMember[];
  created_at: string;
  updated_at: string;
}

export type WorkspaceListResponse = Workspace[];
export type WorkspaceMembersResponse = WorkspaceMember[];

export interface CreateWorkspaceInput {
  name: string;
  slug?: string;
  description?: string;
}

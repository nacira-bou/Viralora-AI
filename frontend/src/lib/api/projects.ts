import {
  Project,
  ProjectInput,
  ProjectListResponse,
  ProjectSummary,
} from "@/types/project";
import { api } from "./client";

export interface ProjectQuery {
  workspace: string;
  search?: string;
  status?: string;
  platform?: string;
  ordering?: string;
  page?: number;
}

function queryString(query: ProjectQuery): string {
  const params = new URLSearchParams({ workspace: query.workspace });
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.platform) params.set("platform", query.platform);
  if (query.ordering) params.set("ordering", query.ordering);
  if (query.page) params.set("page", String(query.page));
  return params.toString();
}

export const projectApi = {
  list: (query: ProjectQuery): Promise<ProjectListResponse> =>
    api.get(`/projects/?${queryString(query)}`),
  summary: (workspace: string): Promise<ProjectSummary> =>
    api.get(`/projects/summary/?workspace=${encodeURIComponent(workspace)}`),
  create: (data: ProjectInput): Promise<Project> =>
    api.post("/projects/", data),
  get: (id: string): Promise<Project> => api.get(`/projects/${id}/`),
  update: (id: string, data: Partial<ProjectInput>): Promise<Project> =>
    api.patch(`/projects/${id}/`, data),
  archive: (id: string): Promise<Project> =>
    api.post(`/projects/${id}/archive/`),
  delete: (id: string): Promise<void> => api.delete(`/projects/${id}/`),
};

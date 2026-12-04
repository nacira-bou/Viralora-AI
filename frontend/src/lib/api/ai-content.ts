import {
  ContentIdea,
  ContentScript,
  GenerationRun,
  IdeaInput,
  PaginatedResults,
  ScriptContent,
  ScriptVersion,
} from "@/types/ai-content";
import { api } from "./client";

export const aiContentApi = {
  listIdeas: (projectId: string): Promise<PaginatedResults<ContentIdea>> =>
    api.get(`/projects/${projectId}/ideas/`),
  createIdea: (projectId: string, data: IdeaInput): Promise<ContentIdea> =>
    api.post(`/projects/${projectId}/ideas/`, data),
  updateIdea: (
    projectId: string,
    ideaId: number,
    data: Partial<IdeaInput>,
  ): Promise<ContentIdea> =>
    api.patch(`/projects/${projectId}/ideas/${ideaId}/`, data),
  selectIdea: (projectId: string, ideaId: number): Promise<ContentIdea> =>
    api.post(`/projects/${projectId}/ideas/${ideaId}/select/`),
  deleteIdea: (projectId: string, ideaId: number): Promise<void> =>
    api.delete(`/projects/${projectId}/ideas/${ideaId}/`),
  generateIdeas: (
    projectId: string,
    data: { count: number; direction?: string },
  ): Promise<{ ideas: ContentIdea[]; generation: GenerationRun }> =>
    api.post(`/projects/${projectId}/ideas/generate/`, data),

  listScripts: (projectId: string): Promise<PaginatedResults<ContentScript>> =>
    api.get(`/projects/${projectId}/scripts/`),
  createScript: (
    projectId: string,
    data: { title: string; source_idea?: number | null },
  ): Promise<ContentScript> => api.post(`/projects/${projectId}/scripts/`, data),
  generateScript: (
    projectId: string,
    data: { idea_id?: number; title?: string; direction?: string },
  ): Promise<{
    script: ContentScript;
    version: ScriptVersion;
    generation: GenerationRun;
  }> => api.post(`/projects/${projectId}/scripts/generate/`, data),
  deleteScript: (projectId: string, scriptId: number): Promise<void> =>
    api.delete(`/projects/${projectId}/scripts/${scriptId}/`),
  approveScript: (
    projectId: string,
    scriptId: number,
    versionId?: number,
  ): Promise<ContentScript> =>
    api.post(`/projects/${projectId}/scripts/${scriptId}/approve/`, {
      version_id: versionId,
    }),
  listVersions: (
    projectId: string,
    scriptId: number,
  ): Promise<PaginatedResults<ScriptVersion>> =>
    api.get(`/projects/${projectId}/scripts/${scriptId}/versions/`),
  generateVersion: (
    projectId: string,
    scriptId: number,
    direction?: string,
  ): Promise<{ version: ScriptVersion; generation: GenerationRun }> =>
    api.post(`/projects/${projectId}/scripts/${scriptId}/versions/`, {
      mode: "generate",
      direction,
    }),
  saveVersion: (
    projectId: string,
    scriptId: number,
    content: ScriptContent,
  ): Promise<{ version: ScriptVersion }> =>
    api.post(`/projects/${projectId}/scripts/${scriptId}/versions/`, {
      mode: "manual",
      content,
    }),
  listGenerations: (
    projectId: string,
  ): Promise<PaginatedResults<GenerationRun>> =>
    api.get(`/projects/${projectId}/generations/`),
};

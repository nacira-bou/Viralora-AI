export type IdeaStatus = "suggested" | "selected" | "archived";
export type ScriptStatus = "draft" | "generated" | "reviewed" | "approved";
export type GenerationStatus = "running" | "succeeded" | "failed";

export interface GenerationRun {
  id: number;
  kind: "ideas" | "script";
  status: GenerationStatus;
  provider: string;
  model: string;
  prompt_version: string;
  latency_ms: number | null;
  started_at: string;
  completed_at: string | null;
  error_message: string;
}

export interface ContentIdea {
  id: number;
  project: number;
  created_by: string;
  created_by_name: string;
  title: string;
  hook: string;
  concept: string;
  rationale: string;
  keywords: string[];
  status: IdeaStatus;
  is_favorite: boolean;
  generation: GenerationRun | null;
  created_at: string;
  updated_at: string;
}

export interface IdeaInput {
  title: string;
  hook?: string;
  concept: string;
  rationale?: string;
  keywords?: string[];
  is_favorite?: boolean;
  status?: Exclude<IdeaStatus, "selected">;
}

export interface ScriptContent {
  hook: string;
  body: string;
  cta: string;
  notes?: string;
}

export interface ScriptVersion {
  id: number;
  script: number;
  created_by: string;
  created_by_name: string;
  version_number: number;
  content: ScriptContent;
  rendered_text: string;
  notes: string;
  generation: GenerationRun | null;
  created_at: string;
}

export interface ContentScript {
  id: number;
  project: number;
  source_idea: number | null;
  source_idea_title: string | null;
  created_by: string;
  created_by_name: string;
  title: string;
  status: ScriptStatus;
  current_version: ScriptVersion | null;
  version_count: number;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResults<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

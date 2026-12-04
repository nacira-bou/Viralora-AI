import { WorkspaceRole } from "./workspace";

export const PROJECT_STATUSES = [
  "draft",
  "planning",
  "script_ready",
  "in_production",
  "completed",
  "archived",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_PLATFORMS = [
  "tiktok",
  "instagram_reels",
  "youtube_shorts",
  "platform_independent",
] as const;
export type ProjectPlatform = (typeof PROJECT_PLATFORMS)[number];

export type VideoFormat = "short_form" | "story" | "carousel" | "explainer";
export type VideoType =
  | "organic"
  | "ad"
  | "educational"
  | "entertainment"
  | "product";
export type ProjectComplexity = "simple" | "standard" | "advanced";

export interface Project {
  id: number;
  workspace: number | string;
  workspace_name: string;
  owner: string;
  owner_name: string;
  name: string;
  description: string;
  niche: string;
  target_audience: string;
  content_objective: string;
  platform: ProjectPlatform;
  video_format: VideoFormat;
  language: string;
  tone_of_voice: string;
  content_style: string;
  topic: string;
  call_to_action: string;
  keywords: string[];
  target_duration_seconds: number;
  aspect_ratio: string;
  video_type: VideoType;
  complexity: ProjectComplexity;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export type ProjectInput = Pick<
  Project,
  | "name"
  | "description"
  | "niche"
  | "target_audience"
  | "content_objective"
  | "platform"
  | "video_format"
  | "language"
  | "tone_of_voice"
  | "content_style"
  | "topic"
  | "call_to_action"
  | "keywords"
  | "target_duration_seconds"
  | "aspect_ratio"
  | "video_type"
  | "complexity"
  | "status"
> & { workspace: string | number };

export interface ProjectListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Project[];
}

export interface ProjectSummary {
  total: number;
  draft: number;
  in_progress: number;
  completed: number;
  archived: number;
  recent: Project[];
}

export interface ProjectCapabilities {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export function projectCapabilities(role?: WorkspaceRole): ProjectCapabilities {
  const editable = role === "owner" || role === "admin" || role === "editor";
  return {
    canCreate: editable,
    canEdit: editable,
    canDelete: role === "owner" || role === "admin",
  };
}

export const projectStatusLabel: Record<ProjectStatus, string> = {
  draft: "Draft",
  planning: "Planning",
  script_ready: "Script Ready",
  in_production: "In Production",
  completed: "Completed",
  archived: "Archived",
};

export const projectPlatformLabel: Record<ProjectPlatform, string> = {
  tiktok: "TikTok",
  instagram_reels: "Instagram Reels",
  youtube_shorts: "YouTube Shorts",
  platform_independent: "Platform Independent",
};

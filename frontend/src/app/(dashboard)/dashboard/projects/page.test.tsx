import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  role: "owner" as "owner" | "viewer",
  data: {
    count: 1,
    next: null,
    previous: null,
    results: [
      {
        id: 7,
        workspace: "workspace-id",
        workspace_name: "Studio",
        owner: "user-id",
        owner_name: "Creator",
        name: "Launch teaser",
        description: "Launch description",
        niche: "Technology",
        target_audience: "Creators",
        content_objective: "Awareness",
        platform: "tiktok",
        video_format: "short_form",
        language: "English",
        tone_of_voice: "Authentic",
        content_style: "Direct camera",
        topic: "Launch topic",
        call_to_action: "Try it",
        keywords: ["launch"],
        target_duration_seconds: 30,
        aspect_ratio: "9:16",
        video_type: "organic",
        complexity: "standard",
        status: "draft",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-02T00:00:00Z",
      },
    ],
  },
  deleteProject: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useCurrentUser: () => ({ id: "user-id", full_name: "Creator" }),
}));
vi.mock("@/lib/workspace/workspace-context", () => ({
  useWorkspaceContext: () => ({
    selectedWorkspace: {
      id: "workspace-id",
      name: "Studio",
      memberships: [{ user: "user-id", role: state.role }],
    },
  }),
}));
vi.mock("@/hooks/useProjects", () => ({
  useProjects: () => ({
    data: state.data,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));
vi.mock("@/lib/api/projects", () => ({
  projectApi: { delete: state.deleteProject },
}));

import ProjectsPage from "./page";

describe("ProjectsPage", () => {
  beforeEach(() => {
    state.role = "owner";
  });

  it("renders actual workspace project data and actions", () => {
    render(<ProjectsPage />);

    expect(screen.getByText("Launch teaser")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create project" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("hides mutation actions for a viewer", () => {
    state.role = "viewer";
    render(<ProjectsPage />);

    expect(screen.queryByRole("link", { name: "Create project" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("requires confirmation before deletion", () => {
    render(<ProjectsPage />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(state.deleteProject).not.toHaveBeenCalled();
  });
});

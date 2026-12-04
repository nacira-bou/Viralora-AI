import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  role: "owner" as "owner" | "viewer",
  generateIdeas: vi.fn(),
  getProject: vi.fn(),
  listIdeas: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "12" }),
}));
vi.mock("@/hooks/useAuth", () => ({
  useCurrentUser: () => ({ id: "user-id" }),
}));
vi.mock("@/lib/workspace/workspace-context", () => ({
  useWorkspaceContext: () => ({
    selectedWorkspace: {
      id: "workspace-id",
      memberships: [{ user: "user-id", role: state.role }],
    },
  }),
}));
vi.mock("@/lib/api/projects", () => ({
  projectApi: {
    get: state.getProject,
  },
}));
vi.mock("@/lib/api/ai-content", () => ({
  aiContentApi: {
    listIdeas: state.listIdeas,
    generateIdeas: state.generateIdeas,
    updateIdea: vi.fn(),
    selectIdea: vi.fn(),
    createIdea: vi.fn(),
  },
}));

import ProjectIdeasPage from "./page";

describe("ProjectIdeasPage", () => {
  beforeEach(() => {
    state.role = "owner";
    state.getProject.mockResolvedValue({ id: 12, name: "Creator workflow" });
    state.listIdeas.mockResolvedValue({
      count: 1,
      results: [
        {
          id: 7,
          project: 12,
          title: "Workflow angle",
          hook: "Hook",
          concept: "Concept",
          rationale: "Reason",
          keywords: ["workflow"],
          status: "suggested",
          is_favorite: false,
          generation: { provider: "mock" },
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ],
    });
    state.generateIdeas.mockResolvedValue({
      ideas: [],
      generation: { provider: "mock" },
    });
  });

  it("renders persisted ideas and generation controls", async () => {
    render(<ProjectIdeasPage />);

    expect(await screen.findByText("Workflow angle")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Replace with 5 ideas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add idea manually" })).toBeInTheDocument();
  });

  it("hides idea mutation controls from viewers", async () => {
    state.role = "viewer";
    render(<ProjectIdeasPage />);

    await screen.findByText("Workflow angle");
    expect(screen.queryByRole("button", { name: /Replace with/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add idea manually" })).not.toBeInTheDocument();
  });

  it("submits a real generation request", async () => {
    render(<ProjectIdeasPage />);
    await screen.findByText("Workflow angle");
    fireEvent.change(screen.getByLabelText("Creative direction for a new idea set"), {
      target: { value: "Unexpected angle" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Replace with 5 ideas" }));

    await waitFor(() =>
      expect(state.generateIdeas).toHaveBeenCalledWith("12", {
        count: 5,
        direction: "Unexpected angle",
      }),
    );
  });
});

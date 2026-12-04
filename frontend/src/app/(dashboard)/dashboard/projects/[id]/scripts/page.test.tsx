import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  generateScript: vi.fn(),
  getProject: vi.fn(),
  listIdeas: vi.fn(),
  listScripts: vi.fn(),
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
      memberships: [{ user: "user-id", role: "editor" }],
    },
  }),
}));
vi.mock("@/lib/api/projects", () => ({
  projectApi: {
    get: mocks.getProject,
  },
}));
vi.mock("@/lib/api/ai-content", () => ({
  aiContentApi: {
    listIdeas: mocks.listIdeas,
    listScripts: mocks.listScripts,
    generateScript: mocks.generateScript,
  },
}));

import ProjectScriptsPage from "./page";

describe("ProjectScriptsPage", () => {
  it("generates from the selected idea", async () => {
    mocks.getProject.mockResolvedValue({ id: 12, name: "Creator workflow" });
    mocks.listIdeas.mockResolvedValue({
      results: [
        {
          id: 7,
          title: "Selected idea",
          status: "selected",
          keywords: [],
        },
      ],
    });
    mocks.listScripts.mockResolvedValue({ results: [] });
    mocks.generateScript.mockResolvedValue({
      script: {
        id: 4,
        title: "Selected idea",
        status: "generated",
        current_version: null,
        version_count: 1,
      },
      version: {
        id: 9,
        version_number: 1,
        rendered_text: "HOOK\nHook",
        content: { hook: "Hook", body: "Body", cta: "CTA" },
        notes: "",
      },
      generation: { provider: "mock" },
    });
    render(<ProjectScriptsPage />);

    await screen.findByRole("button", { name: "Generate first version" });
    expect(screen.getByLabelText("Source idea")).toHaveValue("7");
    fireEvent.click(screen.getByRole("button", { name: "Generate first version" }));

    await waitFor(() =>
      expect(mocks.generateScript).toHaveBeenCalledWith("12", {
        idea_id: 7,
        direction: "",
      }),
    );
  });
});

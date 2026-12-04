import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  role: "owner" as "owner" | "admin" | "editor",
  update: vi.fn(),
  remove: vi.fn(),
  refetch: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useCurrentUser: () => ({ id: "user-id" }),
}));
vi.mock("@/lib/workspace/workspace-context", () => ({
  useWorkspaceContext: () => ({
    selectedWorkspace: {
      id: "workspace-id",
      name: "Original workspace",
      slug: "original-workspace",
      description: "Original description",
      memberships: [{ id: "membership-id", user: "user-id", role: state.role }],
    },
    refetch: state.refetch,
  }),
}));
vi.mock("@/lib/api", () => ({
  workspaceApi: {
    updateWorkspace: state.update,
    deleteWorkspace: state.remove,
  },
}));

import { WorkspaceDetails } from "./WorkspaceDetails";

describe("WorkspaceDetails", () => {
  beforeEach(() => {
    state.role = "owner";
    state.update.mockResolvedValue({});
    state.remove.mockResolvedValue(undefined);
  });

  it("allows an owner to edit details", async () => {
    render(<WorkspaceDetails />);
    await waitFor(() =>
      expect(screen.getByLabelText("Workspace name")).toHaveValue(
        "Original workspace",
      ),
    );
    fireEvent.change(screen.getByLabelText("Workspace name"), {
      target: { value: "Updated workspace" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save workspace" }));

    await waitFor(() =>
      expect(state.update).toHaveBeenCalledWith("workspace-id", {
        name: "Updated workspace",
        description: "Original description",
      }),
    );
  });

  it("allows admins to edit but hides deletion", () => {
    state.role = "admin";
    render(<WorkspaceDetails />);

    expect(screen.getByRole("button", { name: "Save workspace" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete workspace" })).not.toBeInTheDocument();
  });

  it("hides workspace management for editors", () => {
    state.role = "editor";
    render(<WorkspaceDetails />);

    expect(screen.queryByRole("button", { name: "Save workspace" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete workspace" })).not.toBeInTheDocument();
    expect(screen.getByText(/Only owners and admins/)).toBeInTheDocument();
  });
});

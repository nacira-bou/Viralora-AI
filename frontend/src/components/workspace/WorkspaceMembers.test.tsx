import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  role: "owner" as "owner" | "viewer",
  addMember: vi.fn(),
  updateMember: vi.fn(),
  removeMember: vi.fn(),
  refetch: vi.fn(),
}));

const selectedWorkspace = {
  id: "workspace-id",
  name: "Creator Team",
  memberships: [
    {
      id: "membership-owner",
      user: "user-id",
      user_email: "owner@example.com",
      user_name: "Owner",
      role: "owner",
      joined_at: "2026-01-01T00:00:00Z",
    },
    {
      id: "membership-viewer",
      user: "viewer-id",
      user_email: "viewer@example.com",
      user_name: "Viewer",
      role: "viewer",
      joined_at: "2026-01-02T00:00:00Z",
    },
  ],
};

vi.mock("@/hooks/useAuth", () => ({
  useCurrentUser: () => ({ id: "user-id", email: "owner@example.com" }),
}));
vi.mock("@/lib/workspace/workspace-context", () => ({
  useWorkspaceContext: () => ({
    selectedWorkspace: {
      ...selectedWorkspace,
      memberships: selectedWorkspace.memberships.map((member) =>
        member.user === "user-id" ? { ...member, role: state.role } : member,
      ),
    },
    refetch: state.refetch,
  }),
}));
vi.mock("@/lib/api", () => ({
  workspaceApi: {
    addWorkspaceMember: state.addMember,
    updateWorkspaceMember: state.updateMember,
    removeWorkspaceMember: state.removeMember,
  },
}));

import { WorkspaceMembers } from "./WorkspaceMembers";

describe("WorkspaceMembers", () => {
  beforeEach(() => {
    state.role = "owner";
    state.addMember.mockResolvedValue({
      id: "new",
      user: "new-user",
      user_email: "new@example.com",
      user_name: "New Member",
      role: "editor",
      joined_at: "2026-01-03T00:00:00Z",
    });
    state.updateMember.mockResolvedValue({
      ...selectedWorkspace.memberships[1],
      role: "editor",
    });
  });

  it("allows an owner to add an existing account with a role", async () => {
    render(<WorkspaceMembers />);
    fireEvent.change(screen.getByLabelText("Existing account email"), {
      target: { value: "new@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Role"), {
      target: { value: "editor" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add member" }));

    await waitFor(() =>
      expect(state.addMember).toHaveBeenCalledWith("workspace-id", {
        email: "new@example.com",
        role: "editor",
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "new@example.com now has the editor role.",
    );
  });

  it("changes another member role", async () => {
    render(<WorkspaceMembers />);
    fireEvent.change(screen.getByLabelText("Role for viewer@example.com"), {
      target: { value: "editor" },
    });

    await waitFor(() =>
      expect(state.updateMember).toHaveBeenCalledWith(
        "workspace-id",
        "membership-viewer",
        { role: "editor" },
      ),
    );
  });

  it("hides management controls from a viewer", () => {
    state.role = "viewer";
    render(<WorkspaceMembers />);

    expect(screen.queryByRole("button", { name: "Add member" })).not.toBeInTheDocument();
    expect(screen.getByText(/Only workspace owners and admins/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Role for viewer@example.com")).not.toBeInTheDocument();
  });
});

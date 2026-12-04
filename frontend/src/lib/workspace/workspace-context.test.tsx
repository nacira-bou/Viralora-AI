import { render, screen, waitFor } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  listWorkspaces: vi.fn(),
  createWorkspace: vi.fn(),
}));

vi.mock("@/lib/api", () => ({ workspaceApi: mocks }));
vi.mock("@/lib/auth/auth-context", () => ({
  useAuth: () => ({ status: "authenticated" }),
}));

import { WorkspaceProvider, useWorkspaceContext } from "./workspace-context";

const workspaceA = {
  id: "workspace-a",
  name: "Alpha",
  slug: "alpha",
  description: "",
  owner: "user-1",
  owner_name: "Avery",
  memberships: [],
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};
const workspaceB = { ...workspaceA, id: "workspace-b", name: "Beta", slug: "beta" };

function Harness() {
  const context = useWorkspaceContext();
  return (
    <div>
      <span data-testid="selected">{context.selectedWorkspace?.name ?? "none"}</span>
      <span data-testid="error">{context.error ?? ""}</span>
      <button onClick={() => context.selectWorkspace(workspaceB.id)}>Select Beta</button>
      <button onClick={() => void context.createWorkspace({ name: "New" })}>Create</button>
    </div>
  );
}

describe("WorkspaceProvider", () => {
  beforeEach(() => {
    mocks.listWorkspaces.mockResolvedValue([workspaceA, workspaceB]);
  });

  it("loads workspaces and restores a validated selection", async () => {
    sessionStorage.setItem("viralora.selected-workspace", workspaceB.id);
    render(<WorkspaceProvider><Harness /></WorkspaceProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("selected")).toHaveTextContent("Beta"),
    );
  });

  it("falls back and persists a valid selection when the stored ID is stale", async () => {
    sessionStorage.setItem("viralora.selected-workspace", "missing");
    render(<WorkspaceProvider><Harness /></WorkspaceProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("selected")).toHaveTextContent("Alpha"),
    );
    expect(sessionStorage.getItem("viralora.selected-workspace")).toBe(workspaceA.id);
  });

  it("switches the active workspace", async () => {
    render(<WorkspaceProvider><Harness /></WorkspaceProvider>);
    await screen.findByText("Alpha");
    fireEvent.click(screen.getByRole("button", { name: "Select Beta" }));

    expect(screen.getByTestId("selected")).toHaveTextContent("Beta");
  });

  it("reports an unauthorized or failed workspace load visibly", async () => {
    mocks.listWorkspaces.mockRejectedValue(new Error("Forbidden"));
    render(<WorkspaceProvider><Harness /></WorkspaceProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("error")).toHaveTextContent("Failed to load"),
    );
  });
});

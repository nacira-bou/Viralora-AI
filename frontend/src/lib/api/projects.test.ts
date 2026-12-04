import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("./client", () => ({ api: mocks }));

import { projectApi } from "./projects";

describe("project API", () => {
  beforeEach(() => {
    mocks.get.mockResolvedValue({});
    mocks.post.mockResolvedValue({});
    mocks.patch.mockResolvedValue({});
    mocks.delete.mockResolvedValue(undefined);
  });

  it("builds a workspace-scoped filtered list request", async () => {
    await projectApi.list({
      workspace: "workspace-id",
      search: "launch",
      status: "draft",
      platform: "tiktok",
      ordering: "-updated_at",
      page: 2,
    });

    expect(mocks.get).toHaveBeenCalledWith(
      "/projects/?workspace=workspace-id&search=launch&status=draft&platform=tiktok&ordering=-updated_at&page=2",
    );
  });

  it("uses real create, update, archive, and delete endpoints", async () => {
    const data = { workspace: "workspace-id", name: "Launch" };
    await projectApi.create(data as never);
    await projectApi.update("12", { name: "Updated" });
    await projectApi.archive("12");
    await projectApi.delete("12");

    expect(mocks.post).toHaveBeenCalledWith("/projects/", data);
    expect(mocks.patch).toHaveBeenCalledWith("/projects/12/", {
      name: "Updated",
    });
    expect(mocks.post).toHaveBeenCalledWith("/projects/12/archive/");
    expect(mocks.delete).toHaveBeenCalledWith("/projects/12/");
  });
});

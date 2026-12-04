import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("./client", () => ({ api: mocks }));

import { aiContentApi } from "./ai-content";

describe("AI content API", () => {
  beforeEach(() => {
    mocks.get.mockResolvedValue({});
    mocks.post.mockResolvedValue({});
    mocks.patch.mockResolvedValue({});
    mocks.delete.mockResolvedValue(undefined);
  });

  it("scopes idea and script operations under the project", async () => {
    await aiContentApi.listIdeas("12");
    await aiContentApi.generateIdeas("12", { count: 3, direction: "Specific" });
    await aiContentApi.selectIdea("12", 7);
    await aiContentApi.generateScript("12", { idea_id: 7, direction: "Short" });

    expect(mocks.get).toHaveBeenCalledWith("/projects/12/ideas/");
    expect(mocks.post).toHaveBeenCalledWith("/projects/12/ideas/generate/", {
      count: 3,
      direction: "Specific",
    });
    expect(mocks.post).toHaveBeenCalledWith("/projects/12/ideas/7/select/");
    expect(mocks.post).toHaveBeenCalledWith("/projects/12/scripts/generate/", {
      idea_id: 7,
      direction: "Short",
    });
  });

  it("uses explicit version and approval endpoints", async () => {
    await aiContentApi.generateVersion("12", 4, "Sharper hook");
    await aiContentApi.saveVersion("12", 4, {
      hook: "Hook",
      body: "Body",
      cta: "CTA",
    });
    await aiContentApi.approveScript("12", 4, 9);

    expect(mocks.post).toHaveBeenCalledWith(
      "/projects/12/scripts/4/versions/",
      { mode: "generate", direction: "Sharper hook" },
    );
    expect(mocks.post).toHaveBeenCalledWith(
      "/projects/12/scripts/4/versions/",
      {
        mode: "manual",
        content: { hook: "Hook", body: "Body", cta: "CTA" },
      },
    );
    expect(mocks.post).toHaveBeenCalledWith(
      "/projects/12/scripts/4/approve/",
      { version_id: 9 },
    );
  });
});

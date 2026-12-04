import { beforeEach, describe, expect, it, vi } from "vitest";

const { getToken } = vi.hoisted(() => ({
  getToken: vi.fn<() => Promise<string>>(),
}));
vi.mock("./csrf", () => ({
  csrfManager: { getToken },
}));

import { api } from "./client";

describe("api client", () => {
  beforeEach(() => {
    getToken.mockResolvedValue("csrf-token");
  });

  it("includes credentials and CSRF for unsafe requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await api.post("/example/", { name: "test" });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe("include");
    expect(init.headers).toMatchObject({ "X-CSRFToken": "csrf-token" });
    expect(init.body).toBe(JSON.stringify({ name: "test" }));
  });

  it("does not request CSRF for safe requests", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("[]", { status: 200 })),
    );

    await api.get("/example/");

    expect(getToken).not.toHaveBeenCalled();
  });

  it("normalizes non-JSON API errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("<h1>Unavailable</h1>", { status: 503 })),
    );

    const request = api.get("/example/");

    await expect(request).rejects.toMatchObject({
      status: 503,
      body: "<h1>Unavailable</h1>",
    });
  });

  it("normalizes network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));

    await expect(api.get("/example/")).rejects.toMatchObject({
      status: 0,
    });
  });

  it("refreshes the session once and retries an auth-rejected request", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ detail: "Authentication credentials were not provided." }),
          { status: 403 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "refreshed" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 12 }), { status: 201 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(api.post("/projects/", { name: "Recovered" })).resolves.toEqual({
      id: 12,
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toContain("/auth/refresh/");
    expect(getToken).toHaveBeenLastCalledWith(true);
  });
});

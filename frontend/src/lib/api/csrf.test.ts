import { beforeEach, describe, expect, it, vi } from "vitest";
import { csrfManager } from "./csrf";

describe("CSRF token manager", () => {
  beforeEach(() => {
    csrfManager.clear();
  });

  it("shares one in-flight token request", async () => {
    let resolveResponse!: (response: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveResponse = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const first = csrfManager.getToken();
    const second = csrfManager.getToken();
    resolveResponse(
      new Response(JSON.stringify({ csrfToken: "shared", message: "ok" }), {
        status: 200,
      }),
    );

    await expect(Promise.all([first, second])).resolves.toEqual([
      "shared",
      "shared",
    ]);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("does not hang after a failed token request", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValueOnce(new TypeError("offline"))
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ csrfToken: "retry", message: "ok" }), {
            status: 200,
          }),
        ),
    );

    await expect(csrfManager.getToken()).rejects.toThrow(
      "Unable to prepare a secure request",
    );
    await expect(csrfManager.getToken()).resolves.toBe("retry");
  });
});

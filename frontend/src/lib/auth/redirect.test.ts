import { describe, expect, it } from "vitest";
import { getSafeAuthRedirect } from "./redirect";

describe("safe auth redirect", () => {
  it("allows internal dashboard destinations", () => {
    expect(getSafeAuthRedirect("/dashboard/settings?tab=profile")).toBe(
      "/dashboard/settings?tab=profile",
    );
  });

  it.each([null, "https://example.com", "//example.com", "dashboard"])(
    "rejects unsafe destination %s",
    (value) => {
      expect(getSafeAuthRedirect(value)).toBe("/dashboard");
    },
  );
});

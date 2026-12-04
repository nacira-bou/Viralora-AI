import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  status: "unauthenticated" as "loading" | "authenticated" | "unauthenticated" | "error",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
  usePathname: () => "/dashboard/settings",
}));
vi.mock("@/lib/auth/auth-context", () => ({
  useAuth: () => ({
    status: mocks.status,
    error: null,
    initialize: vi.fn(),
  }),
}));

import { ProtectedRoute } from "./ProtectedRoute";

describe("ProtectedRoute", () => {
  beforeEach(() => {
    mocks.status = "unauthenticated";
    window.history.replaceState({}, "", "/dashboard/settings?tab=profile");
  });

  it("redirects unauthenticated users and preserves an internal destination", async () => {
    render(<ProtectedRoute><p>Secret</p></ProtectedRoute>);

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith(
        "/login?next=%2Fdashboard%2Fsettings%3Ftab%3Dprofile",
      ),
    );
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });

  it("renders protected content after authentication is verified", () => {
    mocks.status = "authenticated";
    render(<ProtectedRoute><p>Secret</p></ProtectedRoute>);

    expect(screen.getByText("Secret")).toBeInTheDocument();
  });
});

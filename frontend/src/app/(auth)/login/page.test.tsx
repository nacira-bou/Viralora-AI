import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  initialize: vi.fn(),
  login: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock("@/lib/auth/auth-context", () => ({
  useAuth: () => ({ initialize: mocks.initialize }),
}));
vi.mock("@/lib/api/auth", () => ({
  authApi: { login: mocks.login },
}));

import LoginPage from "./page";
import { ApiError } from "@/lib/api/client";

describe("LoginPage", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/login");
    mocks.initialize.mockResolvedValue(true);
  });

  it("validates required fields", async () => {
    render(<LoginPage />);

    fireEvent.submit(screen.getByRole("button", { name: "Sign In" }).closest("form")!);

    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it("only redirects after the session is verified", async () => {
    mocks.login.mockResolvedValue({ user: {}, message: "ok" });
    window.history.replaceState({}, "", "/login?next=%2Fdashboard%2Fsettings");
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "creator@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith("/dashboard/settings"),
    );
  });

  it("does not redirect when profile verification fails", async () => {
    mocks.login.mockResolvedValue({ user: {}, message: "ok" });
    mocks.initialize.mockResolvedValue(false);
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "creator@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(
      await screen.findByText(
        "Signed in, but the session could not be verified. Please try again.",
      ),
    ).toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("shows a clear invalid-credentials error", async () => {
    mocks.login.mockRejectedValue(new ApiError("Unauthorized", 401));
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "creator@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(mocks.initialize).not.toHaveBeenCalled();
  });
});

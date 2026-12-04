import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  refresh: vi.fn(),
  logout: vi.fn(),
  getToken: vi.fn(),
}));

vi.mock("@/lib/api/auth", () => ({
  authApi: {
    getCurrentUser: apiMocks.getCurrentUser,
    refresh: apiMocks.refresh,
    logout: apiMocks.logout,
  },
}));
vi.mock("@/lib/api/csrf", () => ({
  csrfManager: {
    getToken: apiMocks.getToken,
    clear: vi.fn(),
  },
}));

import { ApiError } from "@/lib/api/client";
import { useAuth } from "./auth-context";
import { AuthProvider } from "./auth-provider";

const user = {
  id: "user-1",
  email: "creator@example.com",
  first_name: "Avery",
  last_name: "Creator",
  full_name: "Avery Creator",
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
};

function Status() {
  const { status, user: currentUser, error, logout } = useAuth();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="user">{currentUser?.email ?? ""}</span>
      <span data-testid="error">{error ?? ""}</span>
      <button onClick={() => void logout()}>Logout</button>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    apiMocks.getToken.mockResolvedValue("csrf");
  });

  it("restores an authenticated session", async () => {
    apiMocks.getCurrentUser.mockResolvedValue(user);

    render(<AuthProvider><Status /></AuthProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated"),
    );
    expect(screen.getByTestId("user")).toHaveTextContent(user.email);
    expect(apiMocks.refresh).not.toHaveBeenCalled();
  });

  it("refreshes once after an expired access cookie", async () => {
    apiMocks.getCurrentUser
      .mockRejectedValueOnce(new ApiError("Unauthorized", 401))
      .mockResolvedValueOnce(user);
    apiMocks.refresh.mockResolvedValue({ message: "refreshed" });

    render(<AuthProvider><Status /></AuthProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated"),
    );
    expect(apiMocks.refresh).toHaveBeenCalledOnce();
    expect(apiMocks.getCurrentUser).toHaveBeenCalledTimes(2);
  });

  it("becomes unauthenticated when refresh also fails with 401", async () => {
    apiMocks.getCurrentUser.mockRejectedValue(new ApiError("Forbidden", 403));
    apiMocks.refresh.mockRejectedValue(new ApiError("Unauthorized", 401));

    render(<AuthProvider><Status /></AuthProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated"),
    );
    expect(apiMocks.refresh).toHaveBeenCalledOnce();
  });

  it("surfaces backend-unavailable errors instead of pretending to be signed out", async () => {
    apiMocks.getCurrentUser.mockRejectedValue(new ApiError("Offline", 0));

    render(<AuthProvider><Status /></AuthProvider>);

    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("error"),
    );
    expect(screen.getByTestId("error")).toHaveTextContent("Offline");
  });

  it("clears auth state only after backend logout succeeds", async () => {
    apiMocks.getCurrentUser.mockResolvedValue(user);
    apiMocks.logout.mockResolvedValue({ message: "ok" });
    render(<AuthProvider><Status /></AuthProvider>);
    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated"),
    );

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() =>
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated"),
    );
    expect(apiMocks.logout).toHaveBeenCalledOnce();
  });
});

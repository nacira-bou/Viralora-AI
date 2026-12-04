import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  confirm: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock("@/lib/api/auth", () => ({
  authApi: { confirmPasswordReset: mocks.confirm },
}));

import ResetPasswordPage from "./page";

describe("ResetPasswordPage", () => {
  it("validates matching passwords", () => {
    window.history.replaceState({}, "", "/reset-password?uid=user&token=token");
    render(<ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "new-password-123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "different-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Passwords do not match.");
    expect(mocks.confirm).not.toHaveBeenCalled();
  });

  it("submits uid and token from the reset link", async () => {
    window.history.replaceState(
      {},
      "",
      "/reset-password?uid=encoded-user&token=reset-token",
    );
    mocks.confirm.mockResolvedValue({ message: "Password reset successfully." });
    render(<ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "new-password-123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "new-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    await waitFor(() =>
      expect(mocks.confirm).toHaveBeenCalledWith({
        uid: "encoded-user",
        token: "reset-token",
        password: "new-password-123",
        password_confirm: "new-password-123",
      }),
    );
  });
});

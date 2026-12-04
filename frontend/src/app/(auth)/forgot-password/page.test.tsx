import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const requestPasswordReset = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/auth", () => ({
  authApi: { requestPasswordReset },
}));

import ForgotPasswordPage from "./page";

describe("ForgotPasswordPage", () => {
  it("requests a reset without revealing account existence", async () => {
    requestPasswordReset.mockResolvedValue({
      message: "If an active account exists for that email, a link was sent.",
    });
    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "creator@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    await waitFor(() =>
      expect(requestPasswordReset).toHaveBeenCalledWith("creator@example.com"),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "If an active account exists",
    );
  });
});

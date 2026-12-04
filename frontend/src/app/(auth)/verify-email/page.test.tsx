import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  confirm: vi.fn(),
  request: vi.fn(),
  replace: vi.fn(),
}));
vi.mock("@/lib/api/auth", () => ({
  authApi: {
    confirmEmailVerification: mocks.confirm,
    requestEmailVerification: mocks.request,
  },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

import VerifyEmailPage from "./page";

describe("VerifyEmailPage", () => {
  it("verifies a token from the email link", async () => {
    window.history.replaceState(
      {},
      "",
      "/verify-email?uid=encoded&token=verification-token",
    );
    mocks.confirm.mockResolvedValue({ message: "Email verified successfully." });
    render(<VerifyEmailPage />);

    await waitFor(() =>
      expect(mocks.confirm).toHaveBeenCalledWith({
        uid: "encoded",
        token: "verification-token",
      }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email verified successfully.",
    );
  });

  it("explains console delivery mode", async () => {
    window.history.replaceState(
      {},
      "",
      "/verify-email?email=creator%40example.com&delivery=console",
    );
    render(<VerifyEmailPage />);

    expect(
      await screen.findByText(/This local environment uses console email delivery/),
    ).toBeInTheDocument();
  });
});

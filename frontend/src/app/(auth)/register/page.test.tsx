import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  initialize: vi.fn(),
  register: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock("@/lib/auth/auth-context", () => ({
  useAuth: () => ({ initialize: mocks.initialize }),
}));
vi.mock("@/lib/api/auth", () => ({
  authApi: { register: mocks.register },
}));

import RegisterPage from "./page";

describe("RegisterPage", () => {
  beforeEach(() => {
    mocks.initialize.mockResolvedValue(true);
  });

  it("validates password length and confirmation", async () => {
    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Avery" },
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Creator" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "avery@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "short" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "different" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Create Account" }).closest("form")!);

    expect(await screen.findByText("Password must be at least 8 characters")).toBeInTheDocument();
    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    expect(mocks.register).not.toHaveBeenCalled();
  });
});

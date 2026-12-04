import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectInput } from "@/types/project";
import { ProjectForm } from "./ProjectForm";

const completeValues: ProjectInput = {
  workspace: "workspace-id",
  name: "Launch teaser",
  description: "A project",
  niche: "Technology",
  target_audience: "Creators",
  content_objective: "Awareness",
  platform: "tiktok",
  video_format: "short_form",
  language: "English",
  tone_of_voice: "Authentic",
  content_style: "Direct camera",
  topic: "New product launch",
  call_to_action: "Try it",
  keywords: ["launch"],
  target_duration_seconds: 30,
  aspect_ratio: "9:16",
  video_type: "organic",
  complexity: "standard",
  status: "draft",
};

describe("ProjectForm", () => {
  it("validates the current step before advancing", async () => {
    render(
      <ProjectForm
        workspaceId="workspace-id"
        submitLabel="Create project"
        error={null}
        isSubmitting={false}
        onSubmit={vi.fn()}
        cancelHref="/projects"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Project name is required.",
    );
    expect(screen.getByText("Step 1 of 5")).toBeInTheDocument();
  });

  it("submits the complete validated project after review", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ProjectForm
        initial={completeValues}
        workspaceId="workspace-id"
        submitLabel="Create project"
        error={null}
        isSubmitting={false}
        onSubmit={onSubmit}
        cancelHref="/projects"
      />,
    );

    for (let index = 0; index < 4; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      name: "Launch teaser",
      workspace: "workspace-id",
      keywords: ["launch"],
    });
  });
});

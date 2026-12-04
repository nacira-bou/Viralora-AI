"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { useCurrentUser } from "@/hooks/useAuth";
import { projectApi } from "@/lib/api/projects";
import { getApiErrorMessage } from "@/lib/api/client";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import { ProjectInput, projectCapabilities } from "@/types/project";

export default function NewProjectPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const role = selectedWorkspace?.memberships.find(
    (membership) => membership.user === user?.id,
  )?.role;
  const canCreate = useMemo(() => projectCapabilities(role).canCreate, [role]);

  async function createProject(data: ProjectInput) {
    setIsSubmitting(true);
    setError(null);
    try {
      const project = await projectApi.create(data);
      router.replace(`/dashboard/projects/${project.id}?created=1`);
    } catch (caught) {
      setError(
        getApiErrorMessage(caught, "The project could not be created. Try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!selectedWorkspace) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Select a workspace first</h1>
        <p className="mt-3 text-white/45">Create or select a workspace before adding projects.</p>
        <Link href="/dashboard" className="mt-5 inline-block font-semibold text-violet-300">
          Return to dashboard
        </Link>
      </div>
    );
  }

  if (!canCreate) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Read-only workspace access</h1>
        <p className="mt-3 text-white/45">Your viewer role can open projects but cannot create them.</p>
        <Link href="/dashboard/projects" className="mt-5 inline-block font-semibold text-violet-300">
          Browse projects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <Link href="/dashboard/projects" className="text-sm font-medium text-violet-300">
        ← Projects
      </Link>
      <div className="mt-4 mb-7">
        <p className="text-sm font-medium text-violet-300">{selectedWorkspace.name}</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Create a video project</h1>
        <p className="mt-2 text-sm text-white/45">
          Build a structured creative brief now. AI production modules remain coming soon.
        </p>
      </div>
      <ProjectForm
        workspaceId={selectedWorkspace.id}
        submitLabel="Create project"
        error={error}
        isSubmitting={isSubmitting}
        onSubmit={createProject}
        cancelHref="/dashboard/projects"
      />
    </div>
  );
}

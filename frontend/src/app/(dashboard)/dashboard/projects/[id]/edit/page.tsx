"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { useCurrentUser } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/lib/api/client";
import { projectApi } from "@/lib/api/projects";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import { Project, ProjectInput, projectCapabilities } from "@/types/project";

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const role = selectedWorkspace?.memberships.find(
    (membership) => membership.user === user?.id,
  )?.role;
  const canEdit = projectCapabilities(role).canEdit;

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      projectApi
        .get(params.id)
        .then((result) => {
          if (active) setProject(result);
        })
        .catch((caught) => {
          if (active) {
            setLoadError(getApiErrorMessage(caught, "Project could not be loaded."));
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [params.id]);

  async function saveProject(data: ProjectInput) {
    if (!project) return;
    setIsSubmitting(true);
    setSaveError(null);
    try {
      const updated = await projectApi.update(String(project.id), data);
      router.replace(`/dashboard/projects/${updated.id}?updated=1`);
    } catch (caught) {
      setSaveError(getApiErrorMessage(caught, "Changes could not be saved."));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <div className="p-8 text-sm text-white/40">Loading project...</div>;
  if (loadError || !project) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Project unavailable</h1>
        <p className="mt-3 text-white/45">{loadError}</p>
        <Link href="/dashboard/projects" className="mt-5 inline-block text-violet-300">Back to projects</Link>
      </div>
    );
  }
  if (!canEdit || !selectedWorkspace || String(project.workspace) !== String(selectedWorkspace.id)) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Editing is unavailable</h1>
        <p className="mt-3 text-white/45">Your role or active workspace cannot edit this project.</p>
        <Link href={`/dashboard/projects/${project.id}`} className="mt-5 inline-block text-violet-300">View project</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <Link href={`/dashboard/projects/${project.id}`} className="text-sm font-medium text-violet-300">← Project details</Link>
      <div className="mt-4 mb-7">
        <p className="text-sm font-medium text-violet-300">Editing {project.name}</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Update creative brief</h1>
      </div>
      <ProjectForm
        initial={project}
        workspaceId={selectedWorkspace.id}
        submitLabel="Save changes"
        error={saveError}
        isSubmitting={isSubmitting}
        onSubmit={saveProject}
        cancelHref={`/dashboard/projects/${project.id}`}
      />
    </div>
  );
}

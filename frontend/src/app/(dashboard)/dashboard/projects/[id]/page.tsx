"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/projects/ConfirmDialog";
import { ProjectBadge } from "@/components/projects/ProjectBadge";
import { useCurrentUser } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/lib/api/client";
import { projectApi } from "@/lib/api/projects";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import {
  Project,
  projectCapabilities,
  projectPlatformLabel,
} from "@/types/project";

export default function ProjectDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const query = new URLSearchParams(window.location.search);
    if (query.get("created") === "1") return "Project created successfully.";
    if (query.get("updated") === "1") return "Project updated successfully.";
    return null;
  });
  const [confirmation, setConfirmation] = useState<"archive" | "delete" | null>(
    null,
  );
  const [isActing, setIsActing] = useState(false);
  const role = selectedWorkspace?.memberships.find(
    (membership) => membership.user === user?.id,
  )?.role;
  const capabilities = projectCapabilities(role);

  const loadProject = useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    projectApi
      .get(params.id)
      .then((result) => {
        if (active) setProject(result);
      })
      .catch((caught) => {
        if (active) {
          setProject(null);
          setError(getApiErrorMessage(caught, "Project could not be loaded."));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  useEffect(() => {
    const cleanup = window.setTimeout(() => loadProject(), 0);
    return () => {
      window.clearTimeout(cleanup);
    };
  }, [loadProject]);

  async function confirmAction() {
    if (!project || !confirmation) return;
    setIsActing(true);
    setActionError(null);
    try {
      if (confirmation === "delete") {
        await projectApi.delete(String(project.id));
        router.replace("/dashboard/projects");
      } else {
        const archived = await projectApi.archive(String(project.id));
        setProject(archived);
        setSuccess("Project archived.");
        setConfirmation(null);
      }
    } catch (caught) {
      setActionError(
        getApiErrorMessage(
          caught,
          confirmation === "delete"
            ? "The project could not be deleted."
            : "The project could not be archived.",
        ),
      );
    } finally {
      setIsActing(false);
    }
  }

  if (isLoading) {
    return <div className="mx-auto max-w-6xl animate-pulse p-8"><div className="h-64 rounded-2xl bg-white/5" /></div>;
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Project unavailable</h1>
        <p className="mt-3 text-white/45">{error ?? "The project does not exist in your active workspace."}</p>
        <Link href="/dashboard/projects" className="mt-5 inline-block font-semibold text-violet-300">Back to projects</Link>
      </div>
    );
  }

  const belongsToSelectedWorkspace =
    !selectedWorkspace || String(project.workspace) === String(selectedWorkspace.id);

  if (!belongsToSelectedWorkspace) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Project belongs to another workspace</h1>
        <p className="mt-3 text-white/45">Switch to the project&apos;s workspace before opening it here.</p>
        <Link href="/dashboard/projects" className="mt-5 inline-block font-semibold text-violet-300">Back to projects</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <Link href="/dashboard/projects" className="text-sm font-medium text-violet-300">← Projects</Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <ProjectBadge status={project.status} />
            <span className="text-xs text-white/35">{projectPlatformLabel[project.platform]}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{project.name}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-white/45">{project.description || "No description added."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {capabilities.canEdit && (
            <Link href={`/dashboard/projects/${project.id}/edit`} className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white">
              Edit project
            </Link>
          )}
          {capabilities.canEdit && project.status !== "archived" && (
            <button type="button" onClick={() => setConfirmation("archive")} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white/70">
              Archive
            </button>
          )}
          {capabilities.canDelete && (
            <button type="button" onClick={() => setConfirmation("delete")} className="rounded-xl border border-red-400/15 px-4 py-2.5 text-sm font-semibold text-red-300">
              Delete
            </button>
          )}
        </div>
      </div>

      {(success || actionError) && (
        <div role={actionError ? "alert" : "status"} className={`rounded-xl border p-4 text-sm ${actionError ? "border-red-400/15 bg-red-500/10 text-red-200" : "border-emerald-400/15 bg-emerald-500/10 text-emerald-200"}`}>
          {actionError ?? success}
        </div>
      )}

      <section className="rounded-2xl border border-violet-400/15 bg-violet-500/[0.04]">
        <div className="border-b border-white/8 p-5 sm:p-6">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-violet-300">Active module</p>
          <h2 className="mt-2 text-xl font-semibold text-white">Creative brief</h2>
        </div>
        <dl className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
          <Detail label="Niche" value={project.niche} />
          <Detail label="Target audience" value={project.target_audience} />
          <Detail label="Objective" value={project.content_objective} />
          <Detail label="Platform" value={projectPlatformLabel[project.platform]} />
          <Detail label="Duration" value={`${project.target_duration_seconds} seconds`} />
          <Detail label="Aspect ratio" value={project.aspect_ratio} />
          <Detail label="Video format" value={project.video_format.replaceAll("_", " ")} />
          <Detail label="Language" value={project.language} />
          <Detail label="Complexity" value={project.complexity} />
          <Detail label="Tone" value={project.tone_of_voice || "Not specified"} />
          <Detail label="Style" value={project.content_style || "Not specified"} />
          <Detail label="Video type" value={project.video_type.replaceAll("_", " ")} />
          <Detail label="Topic" value={project.topic} wide />
          <Detail label="Call to action" value={project.call_to_action || "Not specified"} wide />
          <Detail label="Keywords" value={project.keywords.join(", ") || "No keywords"} wide />
        </dl>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-white">Production workspace</h2>
        <p className="mt-1 text-sm text-white/40">Reserved containers for later VIRALORA modules.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {["Storyboard", "Scenes", "Assets", "Video", "Publishing"].map((module) => (
            <div key={module} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
              <p className="font-medium text-white/65">{module}</p>
              <p className="mt-2 text-xs uppercase tracking-wider text-white/25">Coming soon</p>
            </div>
          ))}
          <Link href={`/dashboard/projects/${project.id}/ideas`} className="rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-4 transition hover:border-violet-400/40">
            <p className="font-medium text-violet-100">AI Ideas</p>
            <p className="mt-2 text-xs uppercase tracking-wider text-violet-300/60">Generate & select</p>
          </Link>
          <Link href={`/dashboard/projects/${project.id}/scripts`} className="rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-4 transition hover:border-violet-400/40">
            <p className="font-medium text-violet-100">Script Studio</p>
            <p className="mt-2 text-xs uppercase tracking-wider text-violet-300/60">Version & approve</p>
          </Link>
        </div>
      </section>

      <ConfirmDialog
        open={confirmation !== null}
        title={confirmation === "delete" ? "Delete this project?" : "Archive this project?"}
        description={confirmation === "delete" ? "The creative brief and project record will be permanently removed." : "The project remains visible in archived projects and stops being actively worked on."}
        confirmLabel={confirmation === "delete" ? "Delete project" : "Archive project"}
        isBusy={isActing}
        onCancel={() => setConfirmation(null)}
        onConfirm={() => void confirmAction()}
      />
    </div>
  );
}

function Detail({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
      <dt className="text-xs uppercase tracking-wider text-white/30">{label}</dt>
      <dd className="mt-1.5 whitespace-pre-wrap text-sm capitalize leading-6 text-white/75">{value}</dd>
    </div>
  );
}

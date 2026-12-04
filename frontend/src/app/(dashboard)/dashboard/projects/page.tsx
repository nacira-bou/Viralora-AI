"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/projects/ConfirmDialog";
import { ProjectBadge } from "@/components/projects/ProjectBadge";
import { useCurrentUser } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { getApiErrorMessage } from "@/lib/api/client";
import { projectApi } from "@/lib/api/projects";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import {
  Project,
  PROJECT_PLATFORMS,
  PROJECT_STATUSES,
  projectCapabilities,
  projectPlatformLabel,
  projectStatusLabel,
} from "@/types/project";

export default function ProjectsPage() {
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [platform, setPlatform] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const query = useMemo(
    () =>
      selectedWorkspace
        ? {
            workspace: selectedWorkspace.id,
            search,
            status,
            platform,
            ordering: "-updated_at",
            page,
          }
        : null,
    [page, platform, search, selectedWorkspace, status],
  );
  const { data, isLoading, error, refetch } = useProjects(query);
  const role = selectedWorkspace?.memberships.find(
    (membership) => membership.user === user?.id,
  )?.role;
  const capabilities = projectCapabilities(role);

  async function deleteProject() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await projectApi.delete(String(pendingDelete.id));
      setPendingDelete(null);
      refetch();
    } catch (caught) {
      setActionError(
        getApiErrorMessage(caught, "The project could not be deleted."),
      );
    } finally {
      setIsDeleting(false);
    }
  }

  if (!selectedWorkspace) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center">
        <h1 className="text-3xl font-bold text-white">Projects need a workspace</h1>
        <p className="mt-3 text-white/45">Select or create a workspace from the navigation.</p>
        <Link href="/dashboard" className="mt-5 inline-block font-semibold text-violet-300">Go to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-300">{selectedWorkspace.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Video projects</h1>
          <p className="mt-2 text-sm text-white/45">Manage structured briefs for your workspace.</p>
        </div>
        {capabilities.canCreate && (
          <Link href="/dashboard/projects/new" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500">
            Create project
          </Link>
        )}
      </div>

      <div className="mt-7 grid gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
        <label className="min-w-0">
          <span className="sr-only">Search projects</span>
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-400"
            placeholder="Search projects..."
          />
        </label>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#151522] px-3 py-2.5 text-sm text-white/75"
        >
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((value) => (
            <option key={value} value={value}>{projectStatusLabel[value]}</option>
          ))}
        </select>
        <select
          aria-label="Filter by platform"
          value={platform}
          onChange={(event) => {
            setPlatform(event.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#151522] px-3 py-2.5 text-sm text-white/75"
        >
          <option value="">All platforms</option>
          {PROJECT_PLATFORMS.map((value) => (
            <option key={value} value={value}>{projectPlatformLabel[value]}</option>
          ))}
        </select>
        <div className="flex rounded-xl border border-white/10 p-1">
          <button type="button" onClick={() => setView("grid")} className={`rounded-lg px-3 text-xs ${view === "grid" ? "bg-white/10 text-white" : "text-white/40"}`}>
            Grid
          </button>
          <button type="button" onClick={() => setView("list")} className={`rounded-lg px-3 text-xs ${view === "list" ? "bg-white/10 text-white" : "text-white/40"}`}>
            List
          </button>
        </div>
      </div>

      {actionError && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{actionError}</p>}
      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-red-400/15 bg-red-500/5 p-6 text-center text-red-200">
          <p>{error}</p>
          <button type="button" onClick={refetch} className="mt-3 font-semibold underline">Try again</button>
        </div>
      )}

      {isLoading && (
        <div className={view === "grid" ? "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "mt-6 space-y-3"}>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-48 animate-pulse rounded-2xl border border-white/8 bg-white/[0.025]" />
          ))}
        </div>
      )}

      {!isLoading && !error && data?.results.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-white/12 p-12 text-center">
          <h2 className="text-lg font-semibold text-white">
            {search || status || platform ? "No projects match these filters" : "No projects yet"}
          </h2>
          <p className="mt-2 text-sm text-white/40">
            {search || status || platform
              ? "Clear a filter or try another search."
              : capabilities.canCreate
                ? "Create the first real project in this workspace."
                : "An owner, admin, or editor can create the first project."}
          </p>
          {(search || status || platform) && (
            <button type="button" onClick={() => { setSearch(""); setStatus(""); setPlatform(""); }} className="mt-4 text-sm font-semibold text-violet-300">
              Clear filters
            </button>
          )}
        </div>
      )}

      {!isLoading && !error && data && data.results.length > 0 && (
        <>
          <div className={view === "grid" ? "mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "mt-6 space-y-3"}>
            {data.results.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                list={view === "list"}
                canEdit={capabilities.canEdit}
                canDelete={capabilities.canDelete}
                onDelete={() => setPendingDelete(project)}
              />
            ))}
          </div>
          {(data.next || data.previous) && (
            <div className="mt-7 flex items-center justify-center gap-3">
              <button type="button" disabled={!data.previous} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/65 disabled:opacity-30">
                Previous
              </button>
              <span className="text-xs text-white/35">Page {page}</span>
              <button type="button" disabled={!data.next} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/65 disabled:opacity-30">
                Next
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this project?"
        description="This permanently removes the project and its stored creative brief. This action cannot be undone."
        confirmLabel="Delete project"
        isBusy={isDeleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void deleteProject()}
      />
    </div>
  );
}

function ProjectCard({
  project,
  list,
  canEdit,
  canDelete,
  onDelete,
}: {
  project: Project;
  list: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onDelete: () => void;
}) {
  return (
    <article className={`rounded-2xl border border-white/8 bg-white/[0.025] p-5 transition hover:border-violet-400/25 ${list ? "sm:flex sm:items-center sm:justify-between sm:gap-6" : ""}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <ProjectBadge status={project.status} />
          <span className="text-xs text-white/35">{projectPlatformLabel[project.platform]}</span>
        </div>
        <Link href={`/dashboard/projects/${project.id}`} className="mt-3 block truncate text-lg font-semibold text-white hover:text-violet-200">
          {project.name}
        </Link>
        <p className="mt-2 line-clamp-2 text-sm text-white/40">{project.description || project.topic}</p>
        <p className="mt-4 text-xs text-white/30">
          Updated {new Date(project.updated_at).toLocaleDateString()}
        </p>
      </div>
      <div className="mt-5 flex items-center gap-2 sm:mt-0">
        <Link href={`/dashboard/projects/${project.id}`} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/70">Open</Link>
        {canEdit && <Link href={`/dashboard/projects/${project.id}/edit`} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/70">Edit</Link>}
        {canDelete && <button type="button" onClick={onDelete} className="rounded-lg border border-red-400/15 px-3 py-2 text-xs font-medium text-red-300">Delete</button>}
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProjectBadge } from "@/components/projects/ProjectBadge";
import { useCurrentUser } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/lib/api/client";
import { projectApi } from "@/lib/api/projects";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import { ProjectSummary, projectCapabilities, projectPlatformLabel } from "@/types/project";

const upcomingFeatures = [
  {
    name: "Script Studio",
    description: "Shape briefs into clear, creator-first short-form scripts.",
  },
  {
    name: "Trend Discovery",
    description: "Understand emerging formats before building your next concept.",
  },
  {
    name: "AI Video Studio",
    description: "Bring approved concepts from script to a complete 9:16 draft.",
  },
];

export default function DashboardPage() {
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [summary, setSummary] = useState<ProjectSummary | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const firstName = user?.first_name || user?.full_name?.split(" ")[0] || "creator";
  const role = selectedWorkspace?.memberships.find(
    (member) => member.user === user?.id,
  )?.role;
  const canCreate = useMemo(() => projectCapabilities(role).canCreate, [role]);

  useEffect(() => {
    const workspaceId = selectedWorkspace?.id;
    if (!workspaceId) {
      const timeout = window.setTimeout(() => {
        setSummary(null);
        setSummaryError(null);
      }, 0);
      return () => window.clearTimeout(timeout);
    }
    let active = true;
    const timeout = window.setTimeout(() => {
      setIsLoadingSummary(true);
      setSummaryError(null);
      projectApi
        .summary(workspaceId)
        .then((result) => {
          if (active) setSummary(result);
        })
        .catch((caught) => {
          if (active) {
            setSummary(null);
            setSummaryError(
              getApiErrorMessage(caught, "Project overview could not be loaded."),
            );
          }
        })
        .finally(() => {
          if (active) setIsLoadingSummary(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [selectedWorkspace?.id]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <section className="relative overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/15 via-[#12121f] to-cyan-400/5 p-6 sm:p-8">
        <div className="relative max-w-2xl">
          <p className="text-sm font-medium text-violet-300">Your creative workspace</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/55 sm:text-base">
            Plan the next authentic short-form project with a workspace-scoped creative brief.
          </p>
          {canCreate && (
            <Link
              href="/dashboard/projects/new"
              className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-violet-300"
            >
              Create a project
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/35">
                Workspace overview
              </p>
              <h2 className="mt-2 text-xl font-semibold text-white">
                {selectedWorkspace?.name ?? "No workspace selected"}
              </h2>
              <p className="mt-2 text-sm text-white/45">
                {selectedWorkspace?.description ||
                  (selectedWorkspace
                    ? "No workspace description has been added."
                    : "Create a workspace from the workspace selector to begin organizing projects.")}
              </p>
            </div>
            {selectedWorkspace && (
              <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
                {role ?? "member"}
              </span>
            )}
          </div>
        </article>
        <article className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/35">
            Account
          </p>
          <p className="mt-2 truncate text-lg font-semibold text-white">{user?.full_name}</p>
          <p className="mt-1 truncate text-sm text-white/45">{user?.email}</p>
          <Link href="/dashboard/profile" className="mt-4 inline-block text-sm font-medium text-violet-300 hover:text-violet-200">
            View profile
          </Link>
        </article>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Total projects", summary?.total ?? 0],
          ["Drafts", summary?.draft ?? 0],
          ["In progress", summary?.in_progress ?? 0],
          ["Completed", summary?.completed ?? 0],
        ].map(([label, value]) => (
          <article key={label} className="rounded-2xl border border-white/8 bg-white/[0.025] p-4 sm:p-5">
            <p className="text-xs uppercase tracking-wider text-white/30">{label}</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {isLoadingSummary ? "…" : value}
            </p>
          </article>
        ))}
      </section>

      {summaryError && (
        <p role="alert" className="rounded-xl border border-red-400/15 bg-red-500/10 p-4 text-sm text-red-200">
          {summaryError}
        </p>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Recent projects</h2>
            <p className="text-sm text-white/40">Calculated from projects in the active workspace.</p>
          </div>
          {selectedWorkspace && <Link href="/dashboard/projects" className="text-sm font-semibold text-violet-300">View all</Link>}
        </div>
        {!isLoadingSummary && summary?.recent.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summary.recent.map((project) => (
              <Link key={project.id} href={`/dashboard/projects/${project.id}`} className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 transition hover:border-violet-400/25">
                <ProjectBadge status={project.status} />
                <h3 className="mt-3 truncate font-semibold text-white">{project.name}</h3>
                <p className="mt-2 text-xs text-white/35">{projectPlatformLabel[project.platform]}</p>
                <p className="mt-1 line-clamp-2 text-sm text-white/40">{project.description || project.topic}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.018] px-5 py-12 text-center">
            <h3 className="text-base font-semibold text-white">No projects yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/40">
              {canCreate
                ? "Create your first structured video brief for this workspace."
                : "Projects created by your workspace collaborators will appear here."}
            </p>
            {canCreate && <Link href="/dashboard/projects/new" className="mt-4 inline-block text-sm font-semibold text-violet-300">Create the first project</Link>}
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
          <h2 className="text-lg font-semibold text-white">Getting started</h2>
          <ol className="mt-4 space-y-4">
            {[
              ["Create a workspace", "Use the selector to create or switch your team space."],
              ["Review your profile", "Keep your name accurate for workspace collaboration."],
              ["Create a project", "Capture the creative brief with a real workspace-scoped project."],
            ].map(([title, description], index) => (
              <li key={title} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-xs font-bold text-violet-200">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-white/85">{title}</p>
                  <p className="mt-0.5 text-sm text-white/40">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </article>
        <article className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
          <h2 className="text-lg font-semibold text-white">Coming capabilities</h2>
          <div className="mt-4 divide-y divide-white/8">
            {upcomingFeatures.map((feature) => (
              <div key={feature.name} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-white/80">{feature.name}</p>
                <p className="mt-1 text-sm text-white/35">{feature.description}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

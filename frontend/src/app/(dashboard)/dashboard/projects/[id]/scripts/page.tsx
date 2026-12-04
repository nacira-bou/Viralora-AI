"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/projects/ConfirmDialog";
import { useCurrentUser } from "@/hooks/useAuth";
import { aiContentApi } from "@/lib/api/ai-content";
import { getApiErrorMessage } from "@/lib/api/client";
import { projectApi } from "@/lib/api/projects";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import {
  ContentIdea,
  ContentScript,
  ScriptContent,
  ScriptVersion,
} from "@/types/ai-content";
import { Project, projectCapabilities } from "@/types/project";

export default function ProjectScriptsPage() {
  const params = useParams<{ id: string }>();
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [project, setProject] = useState<Project | null>(null);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [scripts, setScripts] = useState<ContentScript[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ideaId, setIdeaId] = useState("");
  const [direction, setDirection] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [versions, setVersions] = useState<Record<number, ScriptVersion[]>>({});
  const [versionMode, setVersionMode] = useState<"generate" | "manual" | null>(
    null,
  );
  const [pendingDelete, setPendingDelete] = useState<ContentScript | null>(null);

  const role = selectedWorkspace?.memberships.find(
    (membership) => membership.user === user?.id,
  )?.role;
  const canEdit = projectCapabilities(role).canEdit;
  const canDelete = projectCapabilities(role).canDelete;

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [loadedProject, loadedIdeas, loadedScripts] = await Promise.all([
        projectApi.get(params.id),
        aiContentApi.listIdeas(params.id),
        aiContentApi.listScripts(params.id),
      ]);
      setProject(loadedProject);
      setIdeas(loadedIdeas.results.filter((idea) => idea.status !== "archived"));
      setScripts(loadedScripts.results);
      const selected = loadedIdeas.results.find(
        (idea) => idea.status === "selected",
      );
      if (selected) setIdeaId(String(selected.id));
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Script workspace could not be loaded."));
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  async function generateScript(event: FormEvent) {
    event.preventDefault();
    setIsWorking(true);
    setError(null);
    setNotice(null);
    try {
      const result = await aiContentApi.generateScript(params.id, {
        idea_id: ideaId ? Number(ideaId) : undefined,
        direction,
      });
      setScripts((current) => [result.script, ...current]);
      setNotice(
        `Version 1 generated with ${result.generation.provider}. Review and approve it below.`,
      );
      setExpandedId(result.script.id);
      setVersions((current) => ({
        ...current,
        [result.script.id]: [result.version],
      }));
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The script could not be generated."));
    } finally {
      setIsWorking(false);
    }
  }

  async function expandScript(script: ContentScript) {
    setExpandedId((current) => (current === script.id ? null : script.id));
    setVersionMode(null);
    if (versions[script.id]) return;
    try {
      const result = await aiContentApi.listVersions(params.id, script.id);
      setVersions((current) => ({ ...current, [script.id]: result.results }));
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Script versions could not be loaded."));
    }
  }

  async function generateVersion(script: ContentScript, newDirection: string) {
    setIsWorking(true);
    setError(null);
    try {
      const result = await aiContentApi.generateVersion(
        params.id,
        script.id,
        newDirection,
      );
      setVersions((current) => ({
        ...current,
        [script.id]: [result.version, ...(current[script.id] ?? [])],
      }));
      setVersionMode(null);
      setNotice(`Version ${result.version.version_number} generated.`);
      await load();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "A new version could not be generated."));
    } finally {
      setIsWorking(false);
    }
  }

  async function saveVersion(
    script: ContentScript,
    content: ScriptContent,
  ) {
    setIsWorking(true);
    setError(null);
    try {
      const result = await aiContentApi.saveVersion(
        params.id,
        script.id,
        content,
      );
      setVersions((current) => ({
        ...current,
        [script.id]: [result.version, ...(current[script.id] ?? [])],
      }));
      setVersionMode(null);
      setNotice(`Manual version ${result.version.version_number} saved.`);
      await load();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The script version could not be saved."));
    } finally {
      setIsWorking(false);
    }
  }

  async function approve(script: ContentScript, version: ScriptVersion) {
    setIsWorking(true);
    setError(null);
    try {
      const updated = await aiContentApi.approveScript(
        params.id,
        script.id,
        version.id,
      );
      setScripts((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setNotice(`Version ${version.version_number} approved.`);
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The script could not be approved."));
    } finally {
      setIsWorking(false);
    }
  }

  async function deleteScript() {
    if (!pendingDelete) return;
    setIsWorking(true);
    try {
      await aiContentApi.deleteScript(params.id, pendingDelete.id);
      setPendingDelete(null);
      setNotice("Script deleted.");
      await load();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The script could not be deleted."));
    } finally {
      setIsWorking(false);
    }
  }

  if (isLoading) return <div className="p-8 text-sm text-white/40">Loading script studio...</div>;
  if (error && !project) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Script studio unavailable</h1>
        <p className="mt-3 text-white/45">{error}</p>
        <Link href={`/dashboard/projects/${params.id}`} className="mt-5 inline-block text-violet-300">Back to project</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <Link href={`/dashboard/projects/${params.id}`} className="text-sm font-semibold text-violet-300">← {project?.name ?? "Project"}</Link>
      <div className="mt-4">
        <p className="text-sm font-medium text-violet-300">Script Studio</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Scripts and versions</h1>
        <p className="mt-2 text-sm text-white/45">
          Generate from the project brief or a selected idea, refine manually, and approve one production-ready version.
        </p>
      </div>

      {canEdit && (
        <form onSubmit={generateScript} className="mt-7 grid gap-3 rounded-2xl border border-violet-400/15 bg-violet-500/[0.04] p-5 sm:grid-cols-2">
          <label className="text-sm text-white/55">
            Source idea
            <select value={ideaId} onChange={(event) => setIdeaId(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#151522] px-4 py-2.5 text-white">
              <option value="">Use the project brief only</option>
              {ideas.map((idea) => <option key={idea.id} value={idea.id}>{idea.title}{idea.status === "selected" ? " — selected" : ""}</option>)}
            </select>
          </label>
          <label className="text-sm text-white/55">
            Generation direction
            <input value={direction} onChange={(event) => setDirection(event.target.value)} maxLength={1000} className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white outline-none focus:border-violet-400" placeholder="Optional creative constraints or changes..." />
          </label>
          <p className="text-xs leading-5 text-white/35 sm:col-span-2">The configured provider is executed server-side. The development default is the clearly labeled mock provider.</p>
          <button type="submit" disabled={isWorking} className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2 sm:w-fit">
            {isWorking ? "Generating..." : "Generate first version"}
          </button>
        </form>
      )}

      {(error || notice) && <p role={error ? "alert" : "status"} className={`mt-5 rounded-xl border p-4 text-sm ${error ? "border-red-400/15 bg-red-500/10 text-red-200" : "border-emerald-400/15 bg-emerald-500/10 text-emerald-200"}`}>{error ?? notice}</p>}

      {scripts.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-white/12 p-12 text-center">
          <h2 className="text-lg font-semibold text-white">No scripts yet</h2>
          <p className="mt-2 text-sm text-white/40">Generate the first script from an idea or from the creative brief.</p>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          {scripts.map((script) => {
            const expanded = expandedId === script.id;
            const scriptVersions = versions[script.id] ?? [];
            return (
              <article key={script.id} className="rounded-2xl border border-white/8 bg-white/[0.025]">
                <button type="button" onClick={() => void expandScript(script)} className="flex w-full items-center justify-between gap-4 p-5 text-left">
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold text-white">{script.title}</span>
                    <span className="mt-1 block text-xs text-white/35">{script.source_idea_title ?? "Project brief"} · {script.version_count} version{script.version_count === 1 ? "" : "s"}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-violet-500/15 px-3 py-1 text-xs capitalize text-violet-200">{script.status}</span>
                </button>
                {expanded && (
                  <div className="border-t border-white/8 p-5">
                    {canEdit && (
                      <div className="mb-5 flex flex-wrap gap-2">
                        <button type="button" onClick={() => setVersionMode("generate")} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white">Generate new version</button>
                        <button type="button" onClick={() => setVersionMode("manual")} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/65">Write manual version</button>
                        {canDelete && <button type="button" onClick={() => setPendingDelete(script)} className="rounded-lg border border-red-400/15 px-3 py-2 text-xs font-medium text-red-300">Delete script</button>}
                      </div>
                    )}
                    {versionMode === "generate" && canEdit && (
                      <GenerateVersionForm
                        isWorking={isWorking}
                        onCancel={() => setVersionMode(null)}
                        onSubmit={(newDirection) => void generateVersion(script, newDirection)}
                      />
                    )}
                    {versionMode === "manual" && canEdit && (
                      <ManualVersionForm
                        initial={scriptVersions[0]?.content}
                        isWorking={isWorking}
                        onCancel={() => setVersionMode(null)}
                        onSubmit={(content) => void saveVersion(script, content)}
                      />
                    )}
                    <div className="mt-5 space-y-4">
                      {scriptVersions.length === 0 && <p className="text-sm text-white/35">Loading versions...</p>}
                      {scriptVersions.map((version) => (
                        <div key={version.id} className="rounded-xl border border-white/8 bg-black/15 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-white/35">Version {version.version_number}</p>
                              <p className="mt-1 text-xs text-white/25">{version.generation ? `${version.generation.provider} · ` : ""}{new Date(version.created_at).toLocaleString()}</p>
                            </div>
                            {canEdit && (
                              <button type="button" disabled={isWorking || script.status === "approved" && script.current_version?.id === version.id} onClick={() => void approve(script, version)} className="rounded-lg border border-emerald-300/15 px-3 py-2 text-xs font-medium text-emerald-200 disabled:opacity-40">
                                {script.status === "approved" && script.current_version?.id === version.id ? "Approved" : "Approve"}
                              </button>
                            )}
                          </div>
                          <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-6 text-white/65">{version.rendered_text}</pre>
                          {version.notes && <p className="mt-3 border-t border-white/8 pt-3 text-xs text-white/35">{version.notes}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete this script?" description="All immutable versions of this script will be permanently deleted." confirmLabel="Delete script" isBusy={isWorking} onCancel={() => setPendingDelete(null)} onConfirm={() => void deleteScript()} />
    </div>
  );
}

function GenerateVersionForm({
  isWorking,
  onCancel,
  onSubmit,
}: {
  isWorking: boolean;
  onCancel: () => void;
  onSubmit: (direction: string) => void;
}) {
  const [direction, setDirection] = useState("");
  return (
    <div className="mb-5 rounded-xl border border-violet-400/15 bg-violet-500/5 p-4">
      <label className="block text-sm text-white/65">Version direction<input value={direction} onChange={(event) => setDirection(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white" placeholder="Sharpen the hook, add proof, shorten pacing..." /></label>
      <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={onCancel} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60">Cancel</button><button type="button" disabled={isWorking} onClick={() => onSubmit(direction)} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Generate version</button></div>
    </div>
  );
}

function ManualVersionForm({
  initial,
  isWorking,
  onCancel,
  onSubmit,
}: {
  initial?: ScriptContent;
  isWorking: boolean;
  onCancel: () => void;
  onSubmit: (content: ScriptContent) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit({
      hook: String(form.get("hook") ?? ""),
      body: String(form.get("body") ?? ""),
      cta: String(form.get("cta") ?? ""),
      notes: String(form.get("notes") ?? ""),
    });
  }
  return (
    <form onSubmit={submit} className="mb-5 space-y-3 rounded-xl border border-white/10 bg-black/15 p-4">
      <label className="block text-sm text-white/65">Hook<textarea name="hook" required defaultValue={initial?.hook} rows={2} className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" /></label>
      <label className="block text-sm text-white/65">Script body<textarea name="body" required defaultValue={initial?.body} rows={8} className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" /></label>
      <label className="block text-sm text-white/65">Call to action<textarea name="cta" defaultValue={initial?.cta} rows={2} className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" /></label>
      <label className="block text-sm text-white/65">Revision notes<textarea name="notes" rows={2} className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" /></label>
      <div className="flex justify-end gap-2"><button type="button" onClick={onCancel} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60">Cancel</button><button type="submit" disabled={isWorking} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Save new version</button></div>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useCurrentUser } from "@/hooks/useAuth";
import { aiContentApi } from "@/lib/api/ai-content";
import { getApiErrorMessage } from "@/lib/api/client";
import { projectApi } from "@/lib/api/projects";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import { ContentIdea, IdeaInput } from "@/types/ai-content";
import { Project, projectCapabilities } from "@/types/project";

export default function ProjectIdeasPage() {
  const params = useParams<{ id: string }>();
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const [project, setProject] = useState<Project | null>(null);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [direction, setDirection] = useState("");
  const [count, setCount] = useState(5);
  const [manualOpen, setManualOpen] = useState(false);
  const [editing, setEditing] = useState<ContentIdea | null>(null);

  const role = selectedWorkspace?.memberships.find(
    (membership) => membership.user === user?.id,
  )?.role;
  const canEdit = projectCapabilities(role).canEdit;

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [loadedProject, loadedIdeas] = await Promise.all([
        projectApi.get(params.id),
        aiContentApi.listIdeas(params.id),
      ]);
      setProject(loadedProject);
      setIdeas(loadedIdeas.results);
    } catch (caught) {
      setError(getApiErrorMessage(caught, "AI ideas could not be loaded."));
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const selectedIdea = useMemo(
    () => ideas.find((idea) => idea.status === "selected"),
    [ideas],
  );

  async function generateIdeas(event: FormEvent) {
    event.preventDefault();
    setIsWorking(true);
    setError(null);
    setNotice(null);
    try {
      const result = await aiContentApi.generateIdeas(params.id, {
        count,
        direction,
      });
      setIdeas(result.ideas);
      setNotice(
        `Previous active ideas were archived. ${result.ideas.length} new ideas generated with ${result.generation.provider}.`,
      );
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Ideas could not be generated."));
    } finally {
      setIsWorking(false);
    }
  }

  async function runAction(
    action: () => Promise<ContentIdea | void>,
    successMessage: string,
  ) {
    setIsWorking(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(successMessage);
      await load();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The idea could not be updated."));
    } finally {
      setIsWorking(false);
    }
  }

  async function saveManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input: IdeaInput = {
      title: String(form.get("title") ?? ""),
      hook: String(form.get("hook") ?? ""),
      concept: String(form.get("concept") ?? ""),
      rationale: String(form.get("rationale") ?? ""),
      keywords: String(form.get("keywords") ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    setIsWorking(true);
    setError(null);
    try {
      if (editing) {
        await aiContentApi.updateIdea(params.id, editing.id, input);
        setNotice("Idea updated.");
      } else {
        await aiContentApi.createIdea(params.id, input);
        setNotice("Manual idea created.");
      }
      setManualOpen(false);
      setEditing(null);
      await load();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The idea could not be saved."));
    } finally {
      setIsWorking(false);
    }
  }

  if (isLoading) {
    return <div className="p-8 text-sm text-white/40">Loading project ideas...</div>;
  }

  if (error && !project) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Ideas unavailable</h1>
        <p className="mt-3 text-white/45">{error}</p>
        <Link href={`/dashboard/projects/${params.id}`} className="mt-5 inline-block text-violet-300">Back to project</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <Link href={`/dashboard/projects/${params.id}`} className="text-sm font-semibold text-violet-300">← {project?.name ?? "Project"}</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-300">AI Ideas</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Idea workspace</h1>
          <p className="mt-2 text-sm text-white/45">
            Generate, refine, favorite, and select one direction for script development.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setManualOpen((open) => !open);
            }}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white/75"
          >
            {manualOpen ? "Close manual idea" : "Add idea manually"}
          </button>
        )}
      </div>

      {canEdit && (
        <form onSubmit={generateIdeas} className="mt-7 grid gap-3 rounded-2xl border border-violet-400/15 bg-violet-500/[0.04] p-5 sm:grid-cols-[auto_1fr_auto]">
          <label className="text-sm text-white/55">
            Count
            <select
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
              className="mt-2 block w-full rounded-lg border border-white/10 bg-[#151522] px-3 py-2.5 text-white sm:w-24"
            >
              {[1, 3, 5, 10].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-sm text-white/55">
            Creative direction for a new idea set
            <input
              value={direction}
              onChange={(event) => setDirection(event.target.value)}
              maxLength={1000}
              className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white outline-none focus:border-violet-400"
              placeholder="Optional: focus on a surprising myth, founder story, or practical demo..."
            />
          </label>
          <button type="submit" disabled={isWorking} className="self-end rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {isWorking ? "Replacing ideas..." : `Replace with ${count} ideas`}
          </button>
        </form>
      )}

      {canEdit && (
        <p className="mt-3 text-xs leading-5 text-white/35">
          Generating a new set archives the currently active ideas. Scripts already
          linked to an idea remain unchanged.
        </p>
      )}

      {manualOpen && canEdit && (
        <ManualIdeaForm
          editing={editing}
          isWorking={isWorking}
          onCancel={() => {
            setManualOpen(false);
            setEditing(null);
          }}
          onSubmit={saveManual}
        />
      )}

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className={`mt-5 rounded-xl border p-4 text-sm ${error ? "border-red-400/15 bg-red-500/10 text-red-200" : "border-emerald-400/15 bg-emerald-500/10 text-emerald-200"}`}>
          {error ?? notice}
        </p>
      )}

      {selectedIdea && (
        <div className="mt-6 rounded-xl border border-cyan-300/15 bg-cyan-400/5 p-4 text-sm text-cyan-100/75">
          Selected direction: <strong>{selectedIdea.title}</strong>
        </div>
      )}

      {ideas.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-white/12 p-12 text-center">
          <h2 className="text-lg font-semibold text-white">No ideas yet</h2>
          <p className="mt-2 text-sm text-white/40">
            Generate ideas from the project brief or add a manual direction.
          </p>
        </div>
      ) : (
        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          {ideas.map((idea) => (
            <article key={idea.id} className={`rounded-2xl border p-5 ${idea.status === "selected" ? "border-cyan-300/30 bg-cyan-400/[0.04]" : "border-white/8 bg-white/[0.025]"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {idea.is_favorite && <span className="text-xs text-amber-200">Favorite</span>}
                    <span className="text-xs capitalize text-white/35">{idea.status}</span>
                    {idea.generation?.provider === "mock" && <span className="text-xs text-white/25">Mock</span>}
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-white">{idea.title}</h2>
                </div>
                <span className="text-xs text-white/25">{new Date(idea.updated_at).toLocaleDateString()}</span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <p className="font-medium text-violet-200">{idea.hook || "No hook provided"}</p>
                <p className="leading-6 text-white/55">{idea.concept}</p>
                {idea.rationale && <p className="leading-6 text-white/35">{idea.rationale}</p>}
                {idea.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {idea.keywords.map((keyword) => <span key={keyword} className="rounded-full bg-white/5 px-2 py-1 text-xs text-white/45">{keyword}</span>)}
                  </div>
                )}
              </div>
              {canEdit && (
                <div className="mt-5 flex flex-wrap gap-2">
                  <button type="button" disabled={isWorking || idea.status === "selected"} onClick={() => void runAction(() => aiContentApi.selectIdea(params.id, idea.id), "Idea selected for script development.")} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">
                    {idea.status === "selected" ? "Selected" : "Select"}
                  </button>
                  <button type="button" disabled={isWorking} onClick={() => void runAction(() => aiContentApi.updateIdea(params.id, idea.id, { is_favorite: !idea.is_favorite }), idea.is_favorite ? "Removed from favorites." : "Added to favorites.")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/65">
                    {idea.is_favorite ? "Unfavorite" : "Favorite"}
                  </button>
                  <button type="button" disabled={isWorking} onClick={() => { setEditing(idea); setManualOpen(true); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/65">Edit</button>
                  <button type="button" disabled={isWorking || idea.status === "archived"} onClick={() => void runAction(() => aiContentApi.updateIdea(params.id, idea.id, { status: "archived" }), "Idea archived.")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/45">
                    Archive
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ManualIdeaForm({
  editing,
  isWorking,
  onCancel,
  onSubmit,
}: {
  editing: ContentIdea | null;
  isWorking: boolean;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const inputClass = "mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white outline-none focus:border-violet-400";
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border border-white/8 bg-white/[0.025] p-5">
      <h2 className="font-semibold text-white">{editing ? "Edit idea" : "Manual idea"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-white/65 sm:col-span-2">Title<input name="title" required defaultValue={editing?.title} className={inputClass} /></label>
        <label className="text-sm text-white/65">Hook<input name="hook" defaultValue={editing?.hook} className={inputClass} /></label>
        <label className="text-sm text-white/65">Keywords<input name="keywords" defaultValue={editing?.keywords.join(", ")} className={inputClass} placeholder="keyword, keyword" /></label>
        <label className="text-sm text-white/65 sm:col-span-2">Concept<textarea name="concept" required rows={4} defaultValue={editing?.concept} className={`${inputClass} resize-y`} /></label>
        <label className="text-sm text-white/65 sm:col-span-2">Rationale<textarea name="rationale" rows={3} defaultValue={editing?.rationale} className={`${inputClass} resize-y`} /></label>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60">Cancel</button>
        <button type="submit" disabled={isWorking} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{isWorking ? "Saving..." : "Save idea"}</button>
      </div>
    </form>
  );
}

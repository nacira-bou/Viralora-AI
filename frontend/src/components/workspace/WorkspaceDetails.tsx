"use client";

import { FormEvent, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/projects/ConfirmDialog";
import { useCurrentUser } from "@/hooks/useAuth";
import { workspaceApi } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api/client";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";

export function WorkspaceDetails() {
  const user = useCurrentUser();
  const { selectedWorkspace, refetch } = useWorkspaceContext();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setName(selectedWorkspace?.name ?? "");
      setDescription(selectedWorkspace?.description ?? "");
      setError(null);
      setNotice(null);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [selectedWorkspace]);

  if (!selectedWorkspace) {
    return (
      <p className="text-sm text-white/40">
        Select or create a workspace to manage it.
      </p>
    );
  }

  const membership = selectedWorkspace.memberships.find(
    (member) => member.user === user?.id,
  );
  const canEdit = membership?.role === "owner" || membership?.role === "admin";
  const canDelete = membership?.role === "owner";

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!selectedWorkspace) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await workspaceApi.updateWorkspace(selectedWorkspace.id, {
        name: name.trim(),
        description: description.trim(),
      });
      setNotice("Workspace updated.");
      await refetch();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The workspace could not be updated."));
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteWorkspace() {
    if (!selectedWorkspace) return;
    setIsSaving(true);
    setError(null);
    try {
      await workspaceApi.deleteWorkspace(selectedWorkspace.id);
      setShowDelete(false);
      window.sessionStorage.removeItem("viralora.selected-workspace");
      await refetch();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The workspace could not be deleted."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <form onSubmit={save}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Workspace details</h2>
            <p className="mt-1 text-sm text-white/40">
              Update the name and description shared with workspace members.
            </p>
          </div>
          {canDelete && (
            <button
              type="button"
              onClick={() => setShowDelete(true)}
              disabled={isSaving}
              className="rounded-lg border border-red-400/15 px-3 py-2 text-sm font-medium text-red-300"
            >
              Delete workspace
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-white/65">
            Workspace name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!canEdit || isSaving}
              required
              maxLength={255}
              className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white outline-none focus:border-violet-400 disabled:cursor-not-allowed disabled:opacity-55"
            />
          </label>
          <label className="text-sm font-medium text-white/65">
            Slug
            <input
              value={selectedWorkspace.slug}
              disabled
              className="mt-2 w-full cursor-not-allowed rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 font-mono text-white/45"
            />
          </label>
          <label className="text-sm font-medium text-white/65 sm:col-span-2">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={!canEdit || isSaving}
              rows={3}
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white outline-none focus:border-violet-400 disabled:cursor-not-allowed disabled:opacity-55"
            />
          </label>
        </div>

        {!canEdit && (
          <p className="mt-4 text-sm text-white/40">
            Only owners and admins can edit workspace details.
          </p>
        )}

        {(error || notice) && (
          <p
            role={error ? "alert" : "status"}
            className={`mt-4 rounded-lg border p-3 text-sm ${
              error
                ? "border-red-400/15 bg-red-500/10 text-red-200"
                : "border-emerald-400/15 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {error ?? notice}
          </p>
        )}

        {canEdit && (
          <button
            type="submit"
            disabled={isSaving || !name.trim()}
            className="mt-5 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save workspace"}
          </button>
        )}
      </form>

      <ConfirmDialog
        open={showDelete}
        title="Delete this workspace?"
        description="All workspace projects, AI ideas, scripts, versions, memberships, and related data will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete workspace"
        isBusy={isSaving}
        onCancel={() => setShowDelete(false)}
        onConfirm={() => void deleteWorkspace()}
      />
    </>
  );
}

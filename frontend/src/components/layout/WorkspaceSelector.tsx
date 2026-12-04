"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/api/client";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";

export function WorkspaceSelector() {
  const {
    workspaces,
    selectedWorkspace,
    isLoading,
    error,
    selectWorkspace,
    createWorkspace,
    refetch,
  } = useWorkspaceContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDocumentClick);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onDocumentClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, [isOpen]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) {
      setSubmitError("Workspace name is required.");
      return;
    }

    setIsCreating(true);
    setSubmitError(null);
    try {
      await createWorkspace({
        name,
        description: String(form.get("description") ?? "").trim(),
      });
      setIsOpen(false);
      event.currentTarget.reset();
    } catch (caught) {
      setSubmitError(
        getApiErrorMessage(caught, "Unable to create the workspace. Try again."),
      );
    } finally {
      setIsCreating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="h-12 animate-pulse rounded-xl border border-white/10 bg-white/5" aria-label="Loading workspaces" />
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-xs text-red-200">
        <p>{error}</p>
        <button className="mt-2 font-semibold underline" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left transition hover:border-violet-400/30 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-violet-400"
        aria-expanded={isOpen}
        aria-controls="workspace-menu"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-white">
            {selectedWorkspace?.name ?? "Create a workspace"}
          </span>
          <span className="block text-xs text-white/45">
            {selectedWorkspace
              ? `${workspaces.length} workspace${workspaces.length === 1 ? "" : "s"}`
              : "No workspace yet"}
          </span>
        </span>
        <span aria-hidden="true" className="text-white/45">
          {isOpen ? "⌃" : "⌄"}
        </span>
      </button>

      {isOpen && (
        <div
          id="workspace-menu"
          className="absolute left-0 right-0 top-full z-50 mt-2 rounded-xl border border-white/10 bg-[#151522] p-2 shadow-2xl"
        >
          {workspaces.length > 0 ? (
            <div className="max-h-52 space-y-1 overflow-y-auto">
              {workspaces.map((workspace) => (
                <button
                  key={workspace.id}
                  type="button"
                  onClick={() => {
                    selectWorkspace(workspace.id);
                    setIsOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left transition hover:bg-white/5 ${
                    selectedWorkspace?.id === workspace.id ? "bg-violet-500/10" : ""
                  }`}
                >
                  <span className="block text-sm font-medium text-white">
                    {workspace.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-white/45">
                    {workspace.description || "No description"}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="px-2 py-2 text-sm text-white/55">
              Create your first workspace to organize future projects.
            </p>
          )}

          <form
            onSubmit={handleCreate}
            className="mt-2 space-y-2 border-t border-white/10 pt-3"
          >
            <label className="block text-xs font-medium text-white/70">
              New workspace
              <input
                name="name"
                maxLength={120}
                required
                disabled={isCreating}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none focus:border-violet-400"
                placeholder="Workspace name"
              />
            </label>
            <label className="block text-xs font-medium text-white/70">
              Description
              <input
                name="description"
                disabled={isCreating}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none focus:border-violet-400"
                placeholder="Optional"
              />
            </label>
            {submitError && (
              <p role="alert" className="text-xs text-red-300">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={isCreating}
              className="w-full rounded-lg bg-violet-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
            >
              {isCreating ? "Creating..." : "Create workspace"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

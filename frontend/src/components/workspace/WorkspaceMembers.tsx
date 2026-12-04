"use client";

import { FormEvent, useState } from "react";
import { ConfirmDialog } from "@/components/projects/ConfirmDialog";
import { useCurrentUser } from "@/hooks/useAuth";
import { workspaceApi } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api/client";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import { WorkspaceMember, WorkspaceRole } from "@/types/workspace";

const ROLE_OPTIONS: Array<{ value: WorkspaceRole; label: string }> = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

export function WorkspaceMembers() {
  const user = useCurrentUser();
  const { selectedWorkspace, refetch } = useWorkspaceContext();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>("viewer");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<WorkspaceMember | null>(
    null,
  );

  if (!selectedWorkspace) {
    return (
      <p className="text-sm text-white/40">
        Select a workspace to manage its members.
      </p>
    );
  }

  const currentMembership = selectedWorkspace.memberships.find(
    (member) => member.user === user?.id,
  );
  const canManage =
    currentMembership?.role === "owner" || currentMembership?.role === "admin";

  async function refreshMembers() {
    await refetch();
  }

  async function addMember(event: FormEvent) {
    event.preventDefault();
    if (!selectedWorkspace) return;
    setIsWorking(true);
    setError(null);
    setNotice(null);
    try {
      const member = await workspaceApi.addWorkspaceMember(
        selectedWorkspace.id,
        { email: email.trim().toLowerCase(), role },
      );
      setEmail("");
      setRole("viewer");
      setNotice(`${member.user_email} now has the ${member.role} role.`);
      await refreshMembers();
    } catch (caught) {
      setError(
        getApiErrorMessage(
          caught,
          "The member could not be added. Confirm that they already have an account.",
        ),
      );
    } finally {
      setIsWorking(false);
    }
  }

  async function changeRole(member: WorkspaceMember, nextRole: WorkspaceRole) {
    if (!selectedWorkspace || nextRole === member.role) return;
    setIsWorking(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await workspaceApi.updateWorkspaceMember(
        selectedWorkspace.id,
        member.id,
        { role: nextRole },
      );
      setNotice(`${updated.user_email} is now ${updated.role}.`);
      await refreshMembers();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The role could not be updated."));
    } finally {
      setIsWorking(false);
    }
  }

  async function removeMember() {
    if (!selectedWorkspace || !pendingRemove) return;
    setIsWorking(true);
    setError(null);
    setNotice(null);
    try {
      await workspaceApi.removeWorkspaceMember(
        selectedWorkspace.id,
        pendingRemove.id,
      );
      setNotice(`${pendingRemove.user_email} was removed from the workspace.`);
      setPendingRemove(null);
      await refreshMembers();
    } catch (caught) {
      setError(getApiErrorMessage(caught, "The member could not be removed."));
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Workspace members</h2>
          <p className="mt-1 text-sm text-white/40">
            Add existing Viralora accounts and assign workspace permissions.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/45">
          {selectedWorkspace.memberships.length} member
          {selectedWorkspace.memberships.length === 1 ? "" : "s"}
        </span>
      </div>

      {canManage && (
        <form
          onSubmit={addMember}
          className="mt-5 grid gap-3 rounded-xl border border-violet-400/15 bg-violet-500/[0.04] p-4 sm:grid-cols-[1fr_auto_auto]"
        >
          <label className="text-sm text-white/60">
            Existing account email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isWorking}
              placeholder="member@example.com"
              className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-white outline-none focus:border-violet-400"
            />
          </label>
          <label className="text-sm text-white/60">
            Role
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as WorkspaceRole)}
              disabled={isWorking}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#151522] px-4 py-2.5 text-white"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={isWorking}
            className="self-end rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isWorking ? "Saving..." : "Add member"}
          </button>
        </form>
      )}

      {!canManage && (
        <p className="mt-4 rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 text-sm text-white/40">
          Only workspace owners and admins can add members or change roles.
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

      <div className="mt-5 divide-y divide-white/8 overflow-hidden rounded-xl border border-white/8">
        {selectedWorkspace.memberships.map((member) => {
          const isCurrentUser = member.user === user?.id;
          const isProtectedOwner =
            member.role === "owner" &&
            selectedWorkspace.memberships.filter((item) => item.role === "owner")
              .length === 1;

          return (
            <div
              key={member.id}
              className="flex flex-col gap-3 bg-white/[0.018] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {member.user_name}
                  {isCurrentUser && (
                    <span className="ml-2 text-xs font-normal text-white/30">
                      You
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-white/40">
                  {member.user_email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {canManage && !isProtectedOwner ? (
                  <select
                    aria-label={`Role for ${member.user_email}`}
                    value={member.role}
                    disabled={isWorking}
                    onChange={(event) =>
                      void changeRole(
                        member,
                        event.target.value as WorkspaceRole,
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#151522] px-3 py-2 text-xs capitalize text-white"
                  >
                    {ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs capitalize text-white/55">
                    {member.role}
                  </span>
                )}
                {canManage && !isCurrentUser && !isProtectedOwner && (
                  <button
                    type="button"
                    disabled={isWorking}
                    onClick={() => setPendingRemove(member)}
                    className="rounded-lg border border-red-400/15 px-3 py-2 text-xs font-medium text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Remove workspace member?"
        description={`${
          pendingRemove?.user_email ?? "This member"
        } will lose access to this workspace and its projects.`}
        confirmLabel="Remove member"
        isBusy={isWorking}
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => void removeMember()}
      />
    </>
  );
}

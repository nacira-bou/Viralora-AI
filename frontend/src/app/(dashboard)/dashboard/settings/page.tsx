"use client";

import Link from "next/link";
import { useCurrentUser } from "@/hooks/useAuth";
import { useWorkspaceContext } from "@/lib/workspace/workspace-context";
import { WorkspaceMembers } from "@/components/workspace/WorkspaceMembers";
import { WorkspaceDetails } from "@/components/workspace/WorkspaceDetails";

export default function SettingsPage() {
  const user = useCurrentUser();
  const { selectedWorkspace } = useWorkspaceContext();
  const membership = selectedWorkspace?.memberships.find(
    (member) => member.user === user?.id,
  );

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <p className="text-sm font-medium text-violet-300">Account configuration</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Settings</h1>
      <p className="mt-2 text-sm text-white/45">
        This MVP exposes capabilities supported by the current backend.
      </p>

      <div className="mt-8 space-y-5">
        <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Profile information</h2>
              <p className="mt-1 text-sm text-white/40">Your name can be updated from the profile page.</p>
            </div>
            <Link href="/dashboard/profile" className="rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/5">
              Edit profile
            </Link>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-white/30">Name</dt>
              <dd className="mt-1 text-sm text-white/80">{user?.full_name}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-white/30">Email</dt>
              <dd className="mt-1 break-all text-sm text-white/80">{user?.email}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">Current workspace</h2>
          {selectedWorkspace ? (
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/30">Workspace</dt>
                <dd className="mt-1 text-sm text-white/80">{selectedWorkspace.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/30">Your role</dt>
                <dd className="mt-1 capitalize text-sm text-white/80">{membership?.role ?? "Member"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/30">Members</dt>
                <dd className="mt-1 text-sm text-white/80">{selectedWorkspace.memberships.length}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-white/30">Slug</dt>
                <dd className="mt-1 font-mono text-sm text-white/65">{selectedWorkspace.slug}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm text-white/40">No workspace is selected. Use the workspace selector to create one.</p>
          )}
        </section>

        <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-6">
          <WorkspaceDetails />
        </section>

        <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-6">
          <WorkspaceMembers />
        </section>

        <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">Security</h2>
          <p className="mt-2 text-sm leading-6 text-white/45">
            Authentication uses server-managed HttpOnly cookies with CSRF protection. The browser does not read or persist access and refresh tokens.
          </p>
          <div className="mt-4 border-t border-white/8 pt-4 text-sm text-white/40">
            Password changes, email preferences, and billing are not exposed by the current backend and remain unavailable here.
          </div>
        </section>
      </div>
    </div>
  );
}

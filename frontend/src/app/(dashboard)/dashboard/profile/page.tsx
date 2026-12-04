/**
 * User profile page.
 * Features:
 * - Display current user information
 * - Edit profile form
 * - Save changes
 */

"use client";

import { FormEvent, useRef, useState, useEffect } from "react";
import { useCurrentUser } from "@/hooks/useAuth";
import { authApi } from "@/lib/api/auth";
import { Input, Button, Alert } from "@/components/auth";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";

export default function ProfilePage() {
  const user = useCurrentUser();
  const { initialize } = useAuth();

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Populate form with user data
  useEffect(() => {
    if (user) {
      if (firstNameRef.current) firstNameRef.current.value = user.first_name;
      if (lastNameRef.current) lastNameRef.current.value = user.last_name;
    }
  }, [user]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const firstName = firstNameRef.current?.value.trim();
    const lastName = lastNameRef.current?.value.trim();

    if (!firstName || !lastName) {
      setError("First name and last name are required");
      return;
    }

    setIsSaving(true);

    try {
      await authApi.updateProfile({
        first_name: firstName,
        last_name: lastName,
      });
      await initialize();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError("Failed to update profile. Please try again.");
      } else {
        setError("An unexpected error occurred");
        console.error("Profile update error:", err);
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="p-4 md:p-8">
        <div className="text-center">
          <div className="inline-block mb-4">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-slate-300">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">My Profile</h1>
        <p className="text-sm md:text-base text-slate-400">Manage your account information</p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Profile Card */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 md:p-8 lg:col-span-1">
          <div className="text-center">
            <div className="w-16 md:w-20 h-16 md:h-20 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
              <span className="text-2xl md:text-3xl font-bold text-white">
                {user.first_name[0]}{user.last_name[0]}
              </span>
            </div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-1">
              {user.full_name}
            </h2>
            <p className="text-xs md:text-sm text-slate-400 mb-4 break-all">
              {user.email}
            </p>
            <div className="text-xs md:text-sm text-slate-400">
              <p>Joined {new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 md:p-8 lg:col-span-2">
          <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Edit Profile</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="error">
                {error}
              </Alert>
            )}

            {success && (
              <Alert variant="success">
                Profile updated successfully!
              </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                ref={firstNameRef}
                type="text"
                label="First Name"
                disabled={isSaving}
                required
              />

              <Input
                ref={lastNameRef}
                type="text"
                label="Last Name"
                disabled={isSaving}
                required
              />
            </div>

            <div>
              <label className="block text-xs md:text-sm font-medium text-slate-200 mb-2">
                Email (Read-only)
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full px-4 py-2.5 rounded-lg bg-slate-700/30 border border-slate-600 text-slate-400 cursor-not-allowed text-sm"
              />
              <p className="mt-2 text-xs text-slate-400">
                Email cannot be changed. Contact support if you need to update it.
              </p>
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                isLoading={isSaving}
                disabled={isSaving}
              >
                Save Changes
              </Button>
            </div>
          </form>

          {/* Account Info */}
          <div className="mt-8 pt-8 border-t border-slate-700">
            <h3 className="text-base md:text-lg font-semibold text-white mb-4">
              Account Information
            </h3>
            <div className="space-y-3 text-xs md:text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-slate-400">Account Status:</span>
                <span className="text-green-400 font-medium">Active</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-slate-400">Member Since:</span>
                <span className="text-white">
                  {new Date(user.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-slate-400">Account ID:</span>
                <span className="text-slate-300 font-mono text-xs break-all">
                  {user.id}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

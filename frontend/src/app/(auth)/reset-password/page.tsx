"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Alert, Button, Input } from "@/components/auth";
import { authApi } from "@/lib/api/auth";
import { getApiErrorMessage } from "@/lib/api/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }

    const query = new URLSearchParams(window.location.search);
    const uid = query.get("uid");
    const token = query.get("token");
    if (!uid || !token) {
      setError("This password reset link is incomplete or invalid.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authApi.confirmPasswordReset({
        uid,
        token,
        password,
        password_confirm: passwordConfirm,
      });
      setSuccess(result.message);
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch (caught) {
      setError(
        getApiErrorMessage(
          caught,
          "The password could not be reset. Request a new link and try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Choose a new password
        </h1>
        <p className="text-sm text-slate-300">
          Use at least 8 characters and avoid a commonly used password.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}
        <Input
          type="password"
          name="password"
          label="New password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          required
          disabled={isSubmitting}
        />
        <Input
          type="password"
          name="password_confirm"
          label="Confirm new password"
          value={passwordConfirm}
          onChange={(event) => setPasswordConfirm(event.target.value)}
          autoComplete="new-password"
          required
          disabled={isSubmitting}
        />
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isSubmitting || Boolean(success)}
          className="w-full"
        >
          Reset password
        </Button>
      </form>

      <p className="text-center text-sm text-slate-400">
        Link expired?{" "}
        <Link href="/forgot-password" className="font-medium text-purple-400">
          Request another one
        </Link>
      </p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Alert, Button, Input } from "@/components/auth";
import { authApi } from "@/lib/api/auth";
import { getApiErrorMessage } from "@/lib/api/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);
    try {
      const result = await authApi.requestPasswordReset(email.trim());
      setSuccess(
        result.email_delivery_mode === "console"
          ? `${result.message} Local console mode is enabled, so open the backend logs to copy the reset link.`
          : result.message,
      );
    } catch (caught) {
      setError(
        getApiErrorMessage(
          caught,
          "The reset request could not be sent. Please try again.",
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
          Reset your password
        </h1>
        <p className="text-sm text-slate-300">
          Enter the email address used for your Viralora account.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}
        <Input
          type="email"
          name="email"
          label="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="your@email.com"
          required
          disabled={isSubmitting}
        />
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isSubmitting}
          className="w-full"
        >
          Send reset link
        </Button>
      </form>

      <p className="text-center text-sm text-slate-400">
        Remember your password?{" "}
        <Link href="/login" className="font-medium text-purple-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}

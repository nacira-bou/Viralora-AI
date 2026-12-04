/**
 * Login page for VIRALORA AI.
 * Features:
 * - Email and password form
 * - Client-side validation
 * - Backend validation error display
 * - Loading state
 * - Error handling
 * - Link to registration
 * - Cookie-based authentication
 */

"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";
import { authApi } from "@/lib/api/auth";
import { Input, Button, Alert } from "@/components/auth";
import { ApiError } from "@/lib/api/client";
import { getRequestedRedirect } from "@/lib/auth/redirect";

export default function LoginPage() {
  const router = useRouter();
  const { initialize } = useAuth();

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const email = emailRef.current?.value.trim();
    const password = passwordRef.current?.value;

    // Client-side validation
    const errors: Record<string, string> = {};
    if (!email) errors.email = "Email is required";
    if (!password) errors.password = "Password is required";
    if (email && !email.includes("@")) errors.email = "Invalid email format";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    try {
      await authApi.login({
        email: email!,
        password: password!,
      });

      const authenticated = await initialize();
      if (!authenticated) {
        setError("Signed in, but the session could not be verified. Please try again.");
        return;
      }
      router.replace(getRequestedRedirect());
    } catch (err) {
      if (err instanceof ApiError) {
        // Handle backend validation errors
        if (err.status === 401) {
          const body = err.body as Record<string, unknown> | undefined;
          const emailError = body?.email;
          const verificationRequired =
            typeof emailError === "object" &&
            Array.isArray(emailError) &&
            emailError.some((message) =>
              String(message).toLowerCase().includes("verify your email"),
            );
          setError(
            verificationRequired
              ? "Verify your email address before signing in. Check your inbox or resend verification."
              : "Invalid email or password",
          );
        } else if (err.status === 400 && typeof err.body === "object") {
          const body = err.body as Record<string, unknown>;
          const errors: Record<string, string> = {};
          for (const [key, value] of Object.entries(body)) {
            if (Array.isArray(value)) {
              errors[key] = value[0]?.toString() || "Invalid input";
            } else {
              errors[key] = value?.toString() || "Invalid input";
            }
          }
          setFieldErrors(errors);
        } else {
          setError(err.message || "Login failed. Please try again.");
        }
      } else {
        setError("Unable to sign in. Check your connection and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Welcome to Viralora AI</h1>
        <p className="text-sm md:text-base text-slate-300">Sign in to your creative studio</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="error">
            {error}
          </Alert>
        )}

        <Input
          ref={emailRef}
          type="email"
          placeholder="your@email.com"
          label="Email"
          error={fieldErrors.email}
          disabled={isLoading}
          autoComplete="email"
          required
          name="email"
        />

        <Input
          ref={passwordRef}
          type="password"
          placeholder="••••••••"
          label="Password"
          error={fieldErrors.password}
          disabled={isLoading}
          autoComplete="current-password"
          required
          name="password"
        />

        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-purple-400 hover:text-purple-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          disabled={isLoading}
          className="w-full"
        >
          Sign In
        </Button>
      </form>

      {/* Footer */}
      <div className="text-center text-slate-300 text-xs md:text-sm">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-purple-400 hover:text-purple-300 font-medium">
          Create one
        </Link>
      </div>
    </div>
  );
}

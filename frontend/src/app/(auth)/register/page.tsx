/**
 * Registration page for VIRALORA AI.
 * Features:
 * - Full name, email, password form
 * - Client-side validation
 * - Backend validation error display
 * - Loading state
 * - Error handling
 * - Link to login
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

export default function RegisterPage() {
  const router = useRouter();
  const { initialize } = useAuth();

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const passwordConfirmRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const firstName = firstNameRef.current?.value.trim();
    const lastName = lastNameRef.current?.value.trim();
    const email = emailRef.current?.value.trim();
    const password = passwordRef.current?.value;
    const passwordConfirm = passwordConfirmRef.current?.value;

    // Client-side validation
    const errors: Record<string, string> = {};
    if (!firstName) errors.first_name = "First name is required";
    if (!lastName) errors.last_name = "Last name is required";
    if (!email) errors.email = "Email is required";
    if (!password) errors.password = "Password is required";
    if (!passwordConfirm) errors.password_confirm = "Please confirm your password";

    if (email && !email.includes("@")) {
      errors.email = "Invalid email format";
    }

    if (password && password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }

    if (password && passwordConfirm && password !== passwordConfirm) {
      errors.password_confirm = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    try {
      const result = await authApi.register({
        email: email!,
        password: password!,
        password_confirm: passwordConfirm!,
        first_name: firstName!,
        last_name: lastName!,
      });

      if (result.verification_required) {
        router.replace(
          `/verify-email?email=${encodeURIComponent(email!)}&delivery=${
            result.email_delivery_mode ?? "smtp"
          }`,
        );
        return;
      }

      const authenticated = await initialize();
      if (!authenticated) {
        setError("Account created, but the session could not be verified. Please sign in.");
        return;
      }
      router.replace(getRequestedRedirect());
    } catch (err) {
      if (err instanceof ApiError) {
        // Handle backend validation errors
        if (err.status === 400 && typeof err.body === "object") {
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
          setError(err.message || "Registration failed. Please try again.");
        }
      } else {
        setError("Unable to create your account. Check your connection and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Join Viralora AI</h1>
        <p className="text-sm md:text-base text-slate-300">Create your creative studio account</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="error">
            {error}
          </Alert>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            ref={firstNameRef}
            type="text"
            placeholder="John"
            label="First Name"
            error={fieldErrors.first_name}
            disabled={isLoading}
            autoComplete="given-name"
            required
            name="first_name"
          />

          <Input
            ref={lastNameRef}
            type="text"
            placeholder="Doe"
            label="Last Name"
            error={fieldErrors.last_name}
            disabled={isLoading}
            autoComplete="family-name"
            required
            name="last_name"
          />
        </div>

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
          autoComplete="new-password"
          required
          name="password"
        />

        <Input
          ref={passwordConfirmRef}
          type="password"
          placeholder="••••••••"
          label="Confirm Password"
          error={fieldErrors.password_confirm}
          disabled={isLoading}
          autoComplete="new-password"
          required
          name="password_confirm"
        />

        <Button
          type="submit"
          isLoading={isLoading}
          disabled={isLoading}
          className="w-full"
        >
          Create Account
        </Button>
      </form>

      {/* Footer */}
      <div className="text-center text-slate-300 text-xs md:text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-purple-400 hover:text-purple-300 font-medium">
          Sign in
        </Link>
      </div>
    </div>
  );
}

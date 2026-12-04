"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Input } from "@/components/auth";
import { authApi } from "@/lib/api/auth";
import { getApiErrorMessage } from "@/lib/api/client";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [delivery, setDelivery] = useState<"console" | "smtp">("smtp");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const initialEmail = query.get("email") ?? "";
    const initialDelivery =
      query.get("delivery") === "console" ? "console" : "smtp";
    const timeout = window.setTimeout(() => {
      setEmail(initialEmail);
      setDelivery(initialDelivery);
    }, 0);
    const uid = query.get("uid");
    const token = query.get("token");
    if (!uid || !token) return () => window.clearTimeout(timeout);

    const verificationTimeout = window.setTimeout(async () => {
      setIsWorking(true);
      try {
        const result = await authApi.confirmEmailVerification({ uid, token });
        setNotice(result.message);
        window.setTimeout(() => router.replace("/login"), 1200);
      } catch (caught) {
        setError(
          getApiErrorMessage(
            caught,
            "The verification link is invalid or expired.",
          ),
        );
      } finally {
        setIsWorking(false);
      }
    }, 0);
    return () => {
      window.clearTimeout(timeout);
      window.clearTimeout(verificationTimeout);
    };
  }, [router]);

  async function resend() {
    setError(null);
    setNotice(null);
    setIsWorking(true);
    try {
      const result = await authApi.requestEmailVerification(email.trim());
      setDelivery(result.email_delivery_mode ?? delivery);
      setNotice(result.message);
    } catch (caught) {
      setError(
        getApiErrorMessage(caught, "The verification email could not be sent."),
      );
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Verify your email
        </h1>
        <p className="text-sm text-slate-300">
          Verify your address before signing in to Viralora AI.
        </p>
      </div>

      {delivery === "console" && (
        <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-100">
          This local environment uses console email delivery. Run
          <code className="mx-1 rounded bg-black/20 px-1.5 py-0.5">
            docker compose logs -f backend
          </code>
          and copy the verification or reset link from the log.
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {notice && <Alert variant="success">{notice}</Alert>}

      <Input
        type="email"
        label="Account email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        autoComplete="email"
        required
        disabled={isWorking}
      />
      <Button
        type="button"
        onClick={() => void resend()}
        isLoading={isWorking}
        disabled={isWorking || !email}
        className="w-full"
      >
        Resend verification email
      </Button>

      <p className="text-center text-sm text-slate-400">
        Already verified?{" "}
        <Link href="/login" className="font-medium text-purple-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}

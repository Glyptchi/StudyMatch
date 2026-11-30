"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);

  useEffect(() => {
    const queryEmail = new URLSearchParams(window.location.search).get("email");
    if (queryEmail) setEmail(queryEmail.trim());
    else setResendCooldown(0);
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown(current => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  async function resendConfirmation() {
    if (!email || isResending || resendCooldown > 0) return;
    if (!isSupabaseConfigured()) {
      setError("Supabase isn't configured yet. Check the project URL and publishable key.");
      return;
    }

    setIsResending(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (resendError) setError(resendError.message);
      else {
        setMessage("A new confirmation email is on its way.");
        setResendCooldown(60);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't resend the email. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="px-1 py-3">
      <PageHeading title="Check your email" description="Your StudyMatch account has been created." />
      {email ? (
        <p className="mb-5 break-all text-sm text-muted-foreground">
          We sent a confirmation link to <span className="font-medium text-foreground">{email}</span>.
        </p>
      ) : (
        <p className="mb-5 text-sm text-muted-foreground">We couldn't find the email address for this signup. Please register again.</p>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">Open the email and click its confirmation link. You'll continue to onboarding automatically.</p>

      {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="mt-5 text-sm text-primary">{message}</p>}

      <button
        type="button"
        onClick={resendConfirmation}
        disabled={!email || isResending || resendCooldown > 0}
        className="mt-6 min-h-12 w-full rounded-2xl border border-input px-5 py-3 font-semibold text-primary hover:bg-secondary/30 disabled:cursor-not-allowed disabled:text-muted-foreground"
      >
        {isResending ? "Sending…" : resendCooldown > 0 ? `Resend confirmation email in ${resendCooldown}s` : "Resend confirmation email"}
      </button>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Wrong email? <Link href="/register" className="font-medium text-primary underline">Sign up again</Link>
      </p>
    </div>
  );
}

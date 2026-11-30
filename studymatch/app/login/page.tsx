"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { saveProfileName } from "@/lib/browser-store";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("confirmation") === "failed") {
      setError("We couldn't verify that link. Try signing in, or request a new confirmation email.");
    }
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSupabaseConfigured()) {
      setError("Supabase isn't configured yet. Add its URL and publishable key to .env.local.");
      return;
    }

    const data = new FormData(event.currentTarget);
    setIsSubmitting(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: result, error: signInError } = await supabase.auth.signInWithPassword({
        email: String(data.get("email") ?? "").trim(),
        password: String(data.get("password") ?? ""),
      });

      if (signInError) {
        setError(signInError.message);
      } else {
        const displayName = result.user.user_metadata?.display_name;
        if (typeof displayName === "string" && displayName.trim()) saveProfileName(displayName);
        router.replace("/onboarding");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't connect to Supabase. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col justify-center px-1 py-3">
      <PageHeading
        title="Welcome back!"
        description="Log in and find someone to learn with."
      />
      <form onSubmit={login} onChange={() => setError("")} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="you@example.com"
            className="min-h-12 w-full rounded-2xl border border-input px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            className="min-h-12 w-full rounded-2xl border border-input px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>
        {error && <p id="login-error" role="alert" className="text-sm text-destructive">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          aria-describedby={error ? "login-error" : undefined}
          className="min-h-12 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
        <p className="text-center text-sm text-muted-foreground">New to StudyMatch? <Link href="/register" className="font-medium text-primary underline">Sign up</Link></p>
      </form>
    </div>
  );
}

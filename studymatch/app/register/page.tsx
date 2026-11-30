"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { saveProfileName } from "@/lib/browser-store";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const inputClass = "min-h-12 w-full rounded-2xl border border-input px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    if (!name) {
      setError("Your name can't contain only spaces.");
      return;
    }

    if (password !== data.get("confirmPassword")) {
      setError("Your passwords don't match. Please check them.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("Supabase isn't configured yet. Add its URL and publishable key to .env.local.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      const { data: result, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
      } else if (result.user) {
        saveProfileName(name);
        if (result.session) router.replace("/onboarding");
        else setMessage("Account created. Check your email to confirm it, then log in.");
      } else {
        setError("We couldn't create your account. Please try again.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't connect to Supabase. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="px-1 py-3">
      <PageHeading title="Start your learning journey" description="Sign up and find your kind of study partner." />
      <form onSubmit={register} onChange={() => { setError(""); setMessage(""); }} className="space-y-5">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium">Name</label>
          <input id="name" name="name" autoComplete="name" required maxLength={60} placeholder="Your name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-describedby="password-hint" placeholder="At least 8 characters" className={inputClass} />
          <p id="password-hint" className="mt-2 text-sm text-muted-foreground">Use a demo password with at least 8 characters.</p>
        </div>
        <div>
          <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium">Confirm password</label>
          <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} placeholder="Re-enter your password" aria-invalid={error ? true : undefined} aria-describedby={error ? "register-error" : undefined} className={inputClass} />
        </div>
        {error && <p id="register-error" role="alert" className="text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="text-sm text-primary">{message}</p>}
        <p id="signup-note" className="text-sm leading-relaxed text-muted-foreground">Your account is securely created with StudyMatch. Email confirmation may be required.</p>
        <button type="submit" disabled={isSubmitting} aria-describedby="signup-note" className="min-h-12 w-full rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Creating account…" : "Sign up"}</button>
        <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-medium text-primary underline">Log in</Link></p>
      </form>
    </div>
  );
}

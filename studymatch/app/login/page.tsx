"use client";

import { type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";

export default function LoginPage() {
  const router = useRouter();

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/onboarding");
  }

  return (
    <div className="flex min-h-full flex-col justify-center px-1 py-3">
      <PageHeading
        title="Welcome back!"
        description="Log in and find someone to learn with."
      />
      <form onSubmit={login} className="space-y-5">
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
            placeholder="Enter a demo password"
            className="min-h-12 w-full rounded-2xl border border-input px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>
        <p id="demo-note" className="text-sm leading-relaxed text-muted-foreground">
          Demo mode: use a valid email format and any demo password. Your login details are not sent or stored.
        </p>
        <button
          type="submit"
          aria-describedby="demo-note"
          className="min-h-12 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Log in
        </button>
        <p className="text-center text-sm text-muted-foreground">New to StudyMatch? <Link href="/register" className="font-medium text-primary underline">Sign up</Link></p>
      </form>
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppNavigation } from "@/components/app-navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/onboarding") {
    return <main className="flex min-h-svh justify-center bg-slate-100">{children}</main>;
  }

  return (
    <>
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/swipe" className="text-2xl font-bold tracking-tight text-indigo-600">StudyMatch<span className="text-rose-400">.</span></Link>
          <AppNavigation />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 pb-28 sm:px-8 sm:py-12">{children}</main>
    </>
  );
}

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppNavigation } from "@/components/app-navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") return children;

  if (pathname === "/onboarding") {
    return <main className="flex min-h-svh justify-center bg-slate-100">{children}</main>;
  }

  const isAuth = pathname === "/login" || pathname === "/register";
  const isFixedPage = pathname === "/swipe" || pathname === "/chat";

  if (isAuth) {
    return (
      <div className="flex min-h-dvh flex-col bg-white">
        <header className="shrink-0 border-b border-slate-100 px-6 py-6 lg:px-10">
          <Link href="/" className="text-xl font-bold tracking-tight text-indigo-600">StudyMatch<span className="text-rose-400">.</span></Link>
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh min-w-0 flex-col overflow-hidden bg-white">
      <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-5 lg:px-8">
        <Link href="/" className="text-xl font-bold tracking-tight text-indigo-600">StudyMatch<span className="text-rose-400">.</span></Link>
        <Link href="/profil" aria-label="Buka profil kamu" className="flex items-center gap-3">
          <span className="hidden text-sm font-medium text-slate-600 lg:inline">Alex Saputra</span>
          <span className="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">AS</span>
        </Link>
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <AppNavigation />
        <main key={pathname} className={`min-h-0 min-w-0 flex-1 overscroll-contain px-5 py-5 lg:bg-slate-50 lg:px-8 lg:py-7 ${isFixedPage ? "flex flex-col overflow-hidden" : "overflow-x-hidden overflow-y-auto"}`}>
          <div className={`mx-auto w-full max-w-6xl ${isFixedPage ? "flex min-h-0 flex-1 flex-col" : ""}`}>{children}</div>
        </main>
      </div>
    </div>
  );
}

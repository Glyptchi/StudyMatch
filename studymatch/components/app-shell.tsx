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

  const isAuth = pathname === "/login" || pathname === "/register";
  const isFixedPage = pathname === "/swipe" || pathname === "/chat";

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-100 sm:p-6">
      <div className="relative flex h-dvh w-full min-w-0 max-w-[390px] flex-col overflow-hidden bg-white sm:h-[min(844px,calc(100dvh-3rem))] sm:rounded-3xl sm:shadow-sm">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-5">
          <Link href={isAuth ? "/login" : "/swipe"} className="text-xl font-bold tracking-tight text-indigo-600">StudyMatch<span className="text-rose-400">.</span></Link>
          {!isAuth && <Link href="/profil" aria-label="Buka profil kamu" className="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">AS</Link>}
        </header>
        <main key={pathname} className={`min-h-0 min-w-0 flex-1 overscroll-contain px-5 py-5 ${isFixedPage ? "flex flex-col overflow-hidden" : "overflow-x-hidden overflow-y-auto"}`}>
          {children}
        </main>
        {!isAuth && <AppNavigation />}
      </div>
    </div>
  );
}

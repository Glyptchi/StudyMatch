"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { AppNavigation } from "@/components/app-navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") return children;

  if (pathname === "/onboarding") {
    return <main className="flex min-h-svh justify-center overflow-x-clip bg-muted">{children}</main>;
  }

  const isAuth = pathname === "/login" || pathname === "/register" || pathname === "/verify-email";
  const isChatPage = pathname === "/chat";
  const isFixedPage = pathname === "/swipe" || isChatPage;

  if (isAuth) {
    return (
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-card">
        <AppHeader />
        <main key={pathname} className="page-slide mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh min-w-0 flex-col overflow-hidden bg-card">
      <AppHeader />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <AppNavigation />
        <main key={pathname} className={`page-slide relative z-0 min-h-0 min-w-0 flex-1 overscroll-contain ${isChatPage ? "bg-card p-0" : `lg:px-8 lg:py-7 ${pathname === "/swipe" ? "p-0" : "px-5 py-5"} ${pathname.startsWith("/profil") ? "lg:bg-card" : "lg:bg-background"}`} ${isFixedPage ? "flex flex-col overflow-hidden" : "overflow-x-hidden overflow-y-auto"}`}>
          <div className={`${isChatPage ? "w-full" : "mx-auto w-full max-w-6xl"} ${isFixedPage ? "flex min-h-0 flex-1 flex-col" : ""}`}>{children}</div>
        </main>
      </div>
    </div>
  );
}

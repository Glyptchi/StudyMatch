"use client";

import { ViewTransition, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { AppNavigation } from "@/components/app-navigation";

function PageTransition({ children, route }: { children: ReactNode; route: string }) {
  // Separate route snapshots keep their own size when the mobile header changes.
  return (
    <ViewTransition key={route} enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") return <PageTransition route={pathname}>{children}</PageTransition>;

  if (pathname === "/onboarding") {
    return <PageTransition route={pathname}><main className="flex min-h-svh justify-center bg-muted">{children}</main></PageTransition>;
  }

  const isAuth = pathname === "/login" || pathname === "/register";
  const isChatPage = pathname === "/chat";
  const isFixedPage = pathname === "/swipe" || isChatPage;

  if (isAuth) {
    return (
      <div className="flex min-h-dvh flex-col bg-card">
        <AppHeader />
        <PageTransition route={pathname}>
          <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8">{children}</main>
        </PageTransition>
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh min-w-0 flex-col overflow-hidden bg-card">
      <AppHeader />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <AppNavigation />
        <PageTransition route={pathname}>
          <main className={`relative z-0 min-h-0 min-w-0 flex-1 overscroll-contain ${isChatPage ? "bg-card p-0" : `lg:px-8 lg:py-7 ${pathname === "/swipe" ? "p-0" : "px-5 py-5"} ${pathname.startsWith("/profil") ? "lg:bg-card" : "lg:bg-background"}`} ${isFixedPage ? "flex flex-col overflow-hidden" : "overflow-x-hidden overflow-y-auto"}`}>
            <div className={`${isChatPage ? "w-full" : "mx-auto w-full max-w-6xl"} ${isFixedPage ? "flex min-h-0 flex-1 flex-col" : ""}`}>{children}</div>
          </main>
        </PageTransition>
      </div>
    </div>
  );
}

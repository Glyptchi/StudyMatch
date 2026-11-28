"use client";

import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AppNavigation } from "@/components/app-navigation";
import { getInitials, useProfile } from "@/lib/browser-store";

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
  const { profile } = useProfile();
  const name = profile.name || null;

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
        <header className="shrink-0 border-b border-border px-6 py-6 lg:px-10">
          <Link href="/" className="text-xl font-bold tracking-tight text-primary">StudyMatch<span className="text-accent">.</span></Link>
        </header>
        <PageTransition route={pathname}>
          <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8">{children}</main>
        </PageTransition>
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh min-w-0 flex-col overflow-hidden bg-card">
      <header className={`shrink-0 items-center justify-between border-b border-border px-6 py-5 lg:px-8 ${isFixedPage ? "hidden lg:flex" : "flex"}`}>
        <Link href="/" className="text-xl font-bold tracking-tight text-primary">StudyMatch<span className="text-accent">.</span></Link>
        <Link href="/profil" aria-label="Buka profil kamu" className="flex items-center gap-3">
          <span className="hidden max-w-48 truncate text-sm font-medium text-foreground/80 lg:inline">{name ?? "Profil kamu"}</span>
          <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-full bg-secondary/40 text-sm font-semibold text-primary">{profile.photo ? <Image src={profile.photo} alt="" fill sizes="36px" unoptimized className="object-cover object-[50%_20%]" /> : getInitials(name)}</span>
        </Link>
      </header>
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

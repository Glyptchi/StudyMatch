"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Layers, LoaderCircle, MessageCircle, UserRound, UserRoundPlus, type LucideIcon } from "lucide-react";
import { connectionCopy } from "@/lib/connection-copy";

const links = [
  { href: "/swipe", label: "Swipe", icon: Layers },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/interests", label: connectionCopy.interestedTab, icon: UserRoundPlus },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/profil", label: "Profile", icon: UserRound },
];

function NavigationIcon({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  const { pending } = useLinkStatus();
  return pending ? <><LoaderCircle data-navigation-loading size={20} aria-hidden="true" className="motion-safe:animate-spin" /><span role="status" className="sr-only">Loading {label}…</span></> : <Icon size={20} aria-hidden="true" />;
}

export function AppNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main navigation" className="relative z-50 order-last shrink-0 border-t border-border bg-card px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:order-first lg:w-56 lg:border-t-0 lg:border-r lg:p-4">
      <p className="mb-4 hidden px-4 pt-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase lg:block">Your study space</p>
      <div className="grid grid-cols-5 gap-1 lg:grid-cols-1 lg:gap-2">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:py-3 ${pathname === href || pathname.startsWith(`${href}/`) ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            <NavigationIcon icon={Icon} label={label} />{label}
          </Link>
        ))}
      </div>
      <div className="mt-8 hidden border-t border-border px-4 pt-5 lg:block">
        <p className="text-sm font-semibold text-foreground">Learning is better together.</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Find shared interests. Start a new conversation.</p>
      </div>
    </nav>
  );
}

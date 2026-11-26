"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, Layers, MessageCircle, UserRound } from "lucide-react";

const links = [
  { href: "/swipe", label: "Swipe", icon: Layers },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/like", label: "Like", icon: Heart },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/profil", label: "Profil", icon: UserRound },
];

export function AppNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="z-20 shrink-0 border-t border-slate-100 bg-white px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-5 gap-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${pathname === href ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"}`}>
            <Icon size={20} aria-hidden="true" />{label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

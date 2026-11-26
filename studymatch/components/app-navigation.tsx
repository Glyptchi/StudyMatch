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
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-20 border-t bg-white p-2 sm:static sm:border-0 sm:bg-transparent sm:p-0">
      <div className="mx-auto flex max-w-lg justify-between gap-1 sm:max-w-none sm:gap-2">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition-colors sm:flex-row sm:gap-2 sm:px-4 ${pathname === href ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"}`}>
            <Icon size={18} aria-hidden="true" />{label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono, Figtree } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { AppNavigation } from "@/components/app-navigation";
import { cn } from "@/lib/utils";

const figtree = Figtree({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StudyMatch | Teman Belajar",
  description: "Temukan teman dan kelompok belajar dengan minat yang sama.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", figtree.variable)}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
            <Link href="/swipe" className="text-2xl font-bold tracking-tight text-indigo-600">StudyMatch<span className="text-rose-400">.</span></Link>
            <AppNavigation />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 pb-28 sm:px-8 sm:py-12">{children}</main>
      </body>
    </html>
  );
}

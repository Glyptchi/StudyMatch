import Link from "next/link";
import { BookOpen, Layers, Menu, MessageCircle } from "lucide-react";

const howItWorks = [
  { title: "Jadi dirimu sendiri", description: "Ceritakan minat, kemampuan, dan hal yang ingin kamu pelajari lewat profilmu.", icon: BookOpen },
  { title: "Temukan yang sefrekuensi", description: "Jelajahi profil teman belajar. Suka dengan minatnya? Mulai dari satu swipe.", icon: Layers },
  { title: "Mulai obrolan baru", description: "Kenalan, bertukar ide, dan temukan cara belajar yang cocok buat kalian.", icon: MessageCircle },
];

export default function Home() {
  return (
    <div className="min-h-svh bg-white text-slate-950">
      <header className="relative z-10 flex h-22 items-center justify-between gap-4 px-6 lg:px-12">
        <Link href="/" aria-label="StudyMatch beranda" className="text-2xl font-extrabold tracking-tight text-indigo-600 lg:text-3xl">StudyMatch<span className="text-rose-400">.</span></Link>
        <nav aria-label="Navigasi beranda" className="hidden items-center gap-8 text-base font-medium md:flex lg:gap-12">
          <a href="#tentang" className="hover:text-indigo-600">Tentang</a>
          <a href="#cara-kerja" className="hover:text-indigo-600">Cara kerja</a>
          <Link href="/explore" className="hover:text-indigo-600">Jelajahi</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="inline-flex min-h-11 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-bold text-white hover:bg-indigo-700 lg:px-7 lg:text-base">Masuk</Link>
          <details className="group md:hidden">
            <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-slate-100 [&::-webkit-details-marker]:hidden">
              <Menu size={23} aria-hidden="true" /><span className="sr-only">Menu beranda</span>
            </summary>
            <nav aria-label="Menu beranda mobile" className="absolute inset-x-4 top-20 grid gap-1 rounded-2xl border border-slate-100 bg-white p-3 shadow-lg">
              <a href="#tentang" className="rounded-xl px-4 py-3 text-base hover:bg-indigo-50">Tentang</a>
              <a href="#cara-kerja" className="rounded-xl px-4 py-3 text-base hover:bg-indigo-50">Cara kerja</a>
              <Link href="/explore" className="rounded-xl px-4 py-3 text-base hover:bg-indigo-50">Jelajahi</Link>
            </nav>
          </details>
        </div>
      </header>

      <main>
        <section aria-labelledby="home-title" className="relative flex min-h-[calc(100svh-5.5rem)] flex-col items-center justify-center gap-10 px-6 pt-8 pb-32 text-center sm:px-10 lg:gap-14 lg:px-12">
          <h1 id="home-title" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }} className="max-w-[1600px] text-[clamp(3.25rem,8vw,9.5rem)] leading-[1.05] font-bold tracking-tight text-balance text-indigo-600">
            Berawal dari satu swipe.
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/swipe" className="inline-flex min-h-12 items-center justify-center rounded-full bg-slate-100 px-6 py-3 text-base font-bold text-slate-900 hover:bg-slate-200">Coba dulu</Link>
            <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-base font-bold text-white hover:bg-slate-800">Buat akun</Link>
          </div>
          <a href="#tentang" className="absolute inset-x-6 bottom-8 mx-auto max-w-sm text-sm leading-relaxed text-slate-500 hover:text-indigo-600">
            Satu minat yang sama, banyak hal untuk dipelajari.<br />Temukan teman belajarmu di StudyMatch.
          </a>
        </section>

        <section id="tentang" className="scroll-mt-8 border-t border-slate-100 px-6 py-16 md:px-10 lg:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-6 md:grid-cols-2 md:gap-16">
              <h2 className="max-w-lg text-3xl leading-tight font-bold tracking-tight md:text-4xl">Belajarnya boleh serius.<br /><span className="text-indigo-600">Temannya harus cocok.</span></h2>
              <p className="max-w-lg text-base leading-relaxed text-slate-500 md:text-lg">StudyMatch membantu kamu menemukan teman dengan minat dan tujuan belajar yang sama. Dari diskusi materi, berbagi kemampuan, sampai mencoba hal baru, semuanya bisa dimulai dengan kenalan.</p>
            </div>
            <div id="cara-kerja" className="mt-16 grid scroll-mt-8 gap-10 md:grid-cols-3 md:gap-8">
              {howItWorks.map(({ title, description, icon: Icon }) => (
                <div key={title}>
                  <Icon size={28} strokeWidth={1.6} className="mb-5 text-indigo-600" aria-hidden="true" />
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-500">{description}</p>
                </div>
              ))}
            </div>
            <div className="mt-14"><Link href="/register" className="inline-flex min-h-12 items-center rounded-full bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-700">Temukan teman belajarmu</Link></div>
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-6 py-7 text-sm text-slate-500 lg:px-12">
        <p className="font-semibold text-indigo-600">StudyMatch.</p>
        <p>Belajar lebih seru, bareng.</p>
        <Link href="/login" className="font-medium hover:text-indigo-600">Sudah punya akun? Masuk</Link>
      </footer>
    </div>
  );
}

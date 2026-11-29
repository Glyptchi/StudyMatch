import Link from "next/link";
import { BookOpen, Layers, MessageCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { connectionCopy } from "@/lib/connection-copy";

const howItWorks = [
  { title: "Jadi dirimu sendiri", description: "Ceritakan minat, kemampuan, dan hal yang ingin kamu pelajari lewat profilmu.", icon: BookOpen },
  { title: "Temukan yang sefrekuensi", description: "Jelajahi profil teman belajar. Geser kanan untuk menunjukkan ketertarikan.", icon: Layers },
  { title: connectionCopy.sendOpening, description: "Setelah pesan pembuka dibalas, kalian match dan bisa lanjut ngobrol.", icon: MessageCircle },
];

export default function Home() {
  return (
    <div className="min-h-svh overflow-x-clip bg-card text-foreground">
      <AppHeader />

      <main className="page-slide">
        <section aria-labelledby="home-title" className="relative flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-center gap-10 px-6 pt-8 pb-32 text-center sm:px-10 lg:min-h-[calc(100svh-4rem)] lg:gap-14 lg:px-12">
          <h1 id="home-title" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }} className="max-w-[1600px] text-[clamp(3.25rem,8vw,9.5rem)] leading-[1.05] font-bold tracking-tight text-balance text-primary">
            Berawal dari satu swipe.
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/swipe" className="inline-flex min-h-12 items-center justify-center rounded-full bg-secondary px-6 py-3 text-base font-bold text-secondary-foreground hover:bg-secondary/75">Coba dulu</Link>
            <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 py-3 text-base font-bold text-accent-foreground hover:bg-accent/85">Buat akun</Link>
          </div>
          <a href="#tentang" className="absolute inset-x-6 bottom-8 mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground hover:text-primary">
            Satu minat yang sama, banyak hal untuk dipelajari.<br />Temukan teman belajarmu di StudyMatch.
          </a>
        </section>

        <section id="tentang" className="scroll-mt-8 border-t border-border px-6 py-16 md:px-10 lg:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-6 md:grid-cols-2 md:gap-16">
              <h2 className="max-w-lg text-3xl leading-tight font-bold tracking-tight md:text-4xl">Belajarnya boleh serius.<br /><span className="text-primary">Temannya harus cocok.</span></h2>
              <p className="max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">StudyMatch membantu kamu menemukan teman dengan minat dan tujuan belajar yang sama. Dari diskusi materi, berbagi kemampuan, sampai mencoba hal baru, semuanya bisa dimulai dengan kenalan.</p>
            </div>
            <div id="cara-kerja" className="mt-16 grid scroll-mt-8 gap-10 md:grid-cols-3 md:gap-8">
              {howItWorks.map(({ title, description, icon: Icon }) => (
                <div key={title}>
                  <Icon size={28} strokeWidth={1.6} className="mb-5 text-primary" aria-hidden="true" />
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
            <div className="mt-14"><Link href="/register" className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground hover:bg-primary/90">Temukan teman belajarmu</Link></div>
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-7 text-sm text-muted-foreground lg:px-12">
        <p className="font-semibold text-primary">StudyMatch.</p>
        <p>Belajar lebih seru, bareng.</p>
        <Link href="/login" className="font-medium hover:text-primary">Sudah punya akun? Masuk</Link>
      </footer>
    </div>
  );
}

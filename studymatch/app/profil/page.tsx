"use client";

import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { getInitials, useProfileName } from "@/lib/browser-store";

export default function ProfilPage() {
  const { name, isReady } = useProfileName();

  return (
    <>
      <PageHeading title="Profil kamu" description="Kenalkan dirimu dan ceritakan apa yang ingin kamu pelajari." />
      {!isReady ? (
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">Memuat profil…</p>
      ) : (
        <article className="max-w-3xl overflow-hidden rounded-3xl border border-border bg-card">
          <div className="h-20 bg-primary md:h-32" />
          <div className="px-5 pb-6 md:px-8 md:pb-8">
            <div className="-mt-10 mb-5 flex size-20 items-center justify-center rounded-2xl border-4 border-card bg-secondary text-2xl font-bold text-secondary-foreground">{getInitials(name)}</div>
            <h2 className="text-xl font-bold wrap-anywhere">{name ?? "Namamu belum diisi"}</h2>
            {!name && <Link href="/onboarding" className="mt-3 inline-flex min-h-11 items-center font-medium text-primary underline">Isi nama lewat onboarding</Link>}
            <p className="mt-1 text-sm text-muted-foreground">Mahasiswa Informatika · Semester 4</p>
            <p className="mt-5 text-base leading-relaxed text-foreground/80">Suka belajar hal baru, terutama web development. Lagi cari teman buat diskusi, ngerjain project, dan saling bantu memahami materi kuliah.</p>
            <dl className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div><dt className="text-sm text-muted-foreground">Universitas</dt><dd className="mt-1 font-medium">Universitas Indonesia</dd></div>
              <div><dt className="text-sm text-muted-foreground">Lokasi</dt><dd className="mt-1 font-medium">Depok, Indonesia</dd></div>
              <div><dt className="text-sm text-muted-foreground">Waktu belajar</dt><dd className="mt-1 font-medium">Sore & akhir pekan</dd></div>
              <div><dt className="text-sm text-muted-foreground">Preferensi</dt><dd className="mt-1 font-medium">Online & offline</dd></div>
            </dl>
            <h3 className="mb-3 mt-6 font-semibold">Minat belajar</h3>
            <div className="flex flex-wrap gap-2">{["React", "TypeScript", "UI/UX", "Bahasa Inggris"].map(subject => <span key={subject} className="rounded-full bg-secondary/40 px-3 py-1 text-sm text-primary">{subject}</span>)}</div>
            <p className="mt-6 text-xs text-muted-foreground">{name ? "Nama diambil dari onboarding. Informasi lainnya masih contoh." : "Informasi profil ini masih contoh."}</p>
          </div>
        </article>
      )}
    </>
  );
}

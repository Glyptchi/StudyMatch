"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { students } from "@/lib/dummy-data";
import { useLikedStudentIds } from "@/lib/browser-store";

export default function LikePage() {
  const { likedIds, isReady } = useLikedStudentIds();
  const likedStudents = likedIds.map(id => students.find(student => student.id === id)).filter(student => student !== undefined);

  return (
    <>
      <PageHeading title="Yang kamu sukai" description="Teman belajar yang menarik perhatianmu saat Swipe ada di sini." />
      {!isReady ? (
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">Memuat daftar Suka…</p>
      ) : likedStudents.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-border bg-card px-6 py-12 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-secondary/40 text-primary"><Heart size={28} aria-hidden="true" /></div>
          <h2 className="text-xl font-semibold">Belum ada yang kamu sukai</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">Geser kanan atau tekan Suka pada profil di Swipe. Pilihanmu akan muncul di sini.</p>
          <Link href="/swipe" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85">Cari teman belajar</Link>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">{likedStudents.length} profil kamu sukai</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {likedStudents.map(student => (
              <article key={student.id} className="rounded-3xl border border-border bg-card p-5">
                <div className="flex items-center gap-3">
                  <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${student.color}`}>{student.initials}</div>
                  <div className="min-w-0 flex-1"><h2 className="text-base font-semibold">{student.name}</h2><p className="mt-1 text-sm text-muted-foreground">{student.major}</p></div>
                  <Heart className="shrink-0 text-accent" size={18} aria-hidden="true" />
                </div>
                <p className="my-4 text-sm text-muted-foreground">{student.subjects.join(" · ")}</p>
                <Link href="/chat" className="flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Mulai chat</Link>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Daftar Suka tersimpan di browser ini. Suka belum berarti saling match.</p>
        </>
      )}
    </>
  );
}

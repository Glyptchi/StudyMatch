"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SwipeProfileContent } from "@/components/swipe-profile-content";
import { useProfile } from "@/lib/browser-store";
import { ProfileDetails } from "@/components/profile-details";

export default function ProfilePreviewPage() {
  const { profile, isReady } = useProfile();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const student = {
    name: profile.name || "Namamu",
    photo: profile.photo,
    major: profile.major || profile.education,
    university: profile.school,
    subjects: [...new Set([...profile.purposes, ...profile.skills, ...profile.goals])].slice(0, 5),
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/profil" className="mb-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Kembali ke profil</Link>
      <h1 className="text-2xl font-bold tracking-tight">Pratinjau profilmu</h1>
      <p className="mt-2 mb-6 text-sm leading-relaxed text-muted-foreground">Begini tampilan foto dan informasi profilmu pada kartu Swipe.</p>
      {!isReady ? <p role="status" className="py-12 text-center text-muted-foreground">Memuat pratinjau…</p> : (
        <article aria-label={`Pratinjau profil ${student.name}`} style={{ height: "clamp(480px, calc(100dvh - 360px), 680px)" }} className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-3xl bg-[#12312d]">
          <SwipeProfileContent student={student} />
          <span className="absolute top-5 right-5 rounded-full border border-white/20 bg-[#12312d]/30 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">Pratinjau</span>
          <Link href="/profil/media#photo" className="absolute inset-x-6 bottom-6 flex min-h-12 items-center justify-center rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent/85">{profile.photo ? "Edit foto profil" : "Tambahkan foto profil"}</Link>
        </article>
      )}
      <button ref={detailsButtonRef} type="button" onClick={() => setDetailsOpen(true)} disabled={!isReady} aria-haspopup="dialog" aria-expanded={detailsOpen} className="mx-auto mt-4 flex min-h-12 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground">Lihat profil lengkap</button>
      <ProfileDetails profile={profile} open={detailsOpen} onOpenChange={setDetailsOpen} returnFocusRef={detailsButtonRef} />
    </div>
  );
}

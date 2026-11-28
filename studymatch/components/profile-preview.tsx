"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SwipeProfileContent } from "@/components/swipe-profile-content";
import { ProfileDetails } from "@/components/profile-details";
import type { Profile } from "@/lib/profile-data";

export function ProfilePreview({ profile, onEditPhoto }: { profile: Profile; onEditPhoto?: () => void }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const student = { name: profile.name || "Namamu", photo: profile.photo, major: profile.major || profile.education, university: profile.school, subjects: [...new Set([...profile.purposes, ...profile.skills, ...profile.goals])].slice(0, 5) };
  const actionClass = "absolute inset-x-6 bottom-6 flex min-h-12 items-center justify-center rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent/85";
  const actionText = profile.photo ? "Edit foto utama" : "Tambahkan foto utama";
  return (
    <div>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground">Begini tampilan profilmu di Swipe. Buka profil lengkap untuk melihat cerita dan pengalaman.</p>
      <article aria-label={`Pratinjau profil ${student.name}`} style={{ height: "clamp(480px, calc(100dvh - 360px), 680px)" }} className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-3xl bg-[#12312d]">
        <SwipeProfileContent student={student} />
        <span className="absolute top-5 right-5 rounded-full border border-white/20 bg-[#12312d]/30 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">Pratinjau</span>
        {onEditPhoto ? <button type="button" onClick={onEditPhoto} className={actionClass}>{actionText}</button> : <Link href="/profil/edit#photo" className={actionClass}>{actionText}</Link>}
      </article>
      <button ref={detailsButtonRef} type="button" onClick={() => setDetailsOpen(true)} aria-haspopup="dialog" aria-expanded={detailsOpen} className="mx-auto mt-4 flex min-h-12 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground">Lihat profil lengkap</button>
      <ProfileDetails profile={profile} open={detailsOpen} onOpenChange={setDetailsOpen} returnFocusRef={detailsButtonRef} />
    </div>
  );
}

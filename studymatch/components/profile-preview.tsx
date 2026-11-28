"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BookOpen, MessageCircle, RotateCcw, X } from "lucide-react";
import { SwipeProfileContent } from "@/components/swipe-profile-content";
import { ProfileDetails } from "@/components/profile-details";
import type { Profile } from "@/lib/profile-data";
import { toSwipePreview } from "@/lib/profile-preview";

export function ProfilePreview({ profile, onEditPhoto }: { profile: Profile; onEditPhoto?: () => void }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const student = toSwipePreview(profile);
  const actionClass = "inline-flex min-h-11 items-center justify-center text-sm font-semibold text-primary underline underline-offset-4";
  const actionText = profile.photo ? "Edit foto utama" : "Tambahkan foto utama";
  return (
    <div>
      <article aria-label={`Pratinjau profil ${student.name}`} style={{ height: "clamp(560px, calc(100dvh - 300px), 720px)" }} className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-3xl bg-[#12312d]">
        <SwipeProfileContent student={student} />
        <span className="absolute top-5 right-5 rounded-full border border-white/20 bg-[#12312d]/30 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">Pratinjau</span>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 bottom-8 flex items-center justify-between gap-4 text-white"><span className="flex size-11 items-center justify-center rounded-full bg-black/20"><RotateCcw size={22} /></span><span className="flex size-14 items-center justify-center rounded-full bg-black/20"><X size={27} /></span><span className="flex size-14 items-center justify-center rounded-full bg-black/20"><BookOpen size={29} /></span><span className="flex size-11 items-center justify-center rounded-full bg-black/20"><MessageCircle size={22} /></span></div>
      </article>
      <div className="mx-auto mt-2 flex max-w-[390px] items-center justify-between gap-3">{onEditPhoto ? <button type="button" onClick={onEditPhoto} className={actionClass}>{actionText}</button> : <Link href="/profil/edit#photo" className={actionClass}>{actionText}</Link>}<button ref={detailsButtonRef} type="button" onClick={() => setDetailsOpen(true)} aria-haspopup="dialog" aria-expanded={detailsOpen} className={actionClass}>Lihat profil lengkap</button></div>
      <ProfileDetails profile={profile} open={detailsOpen} onOpenChange={setDetailsOpen} returnFocusRef={detailsButtonRef} />
    </div>
  );
}

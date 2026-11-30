"use client";

import { useRef, useState } from "react";
import { BookOpen, Camera, ChevronUp, MessageCircle, Plus, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { SwipeProfileContent } from "@/components/swipe-profile-content";
import { ProfileDetails } from "@/components/profile-details";
import { AddMediaButton } from "@/components/profile-media-picker";
import type { Profile } from "@/lib/profile-data";
import { toSwipePreview } from "@/lib/profile-preview";

export function ProfilePreview({ profile, onEditSettings, activePanel }: {
  profile: Profile;
  onEditSettings: (panel: "info" | "tags", trigger: HTMLButtonElement) => void;
  activePanel: "info" | "tags" | null;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const student = toSwipePreview(profile);
  const actionClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-[#12312d]/60 px-3 text-sm font-semibold text-white backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <>
      <article aria-label={`Profile preview for ${student.name}`} style={{ height: "clamp(640px, calc(100dvh - 240px), 780px)" }} className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-3xl bg-[#12312d]">
        <SwipeProfileContent student={student} tagAction={<button type="button" onClick={event => onEditSettings("tags", event.currentTarget)} aria-haspopup="dialog" aria-expanded={activePanel === "tags"} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-3 text-sm font-semibold text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><Plus size={17} aria-hidden="true" />{student.subjects.length ? "Edit tags" : "Add tag"}</button>} />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 bg-linear-to-b from-[#12312d]/60 to-transparent p-4">
          <AddMediaButton kind="photo" storyCount={profile.stories.length} ariaLabel="Change preview photo" className={actionClass}><Camera size={18} aria-hidden="true" />Photo</AddMediaButton>
          <button type="button" onClick={event => onEditSettings("info", event.currentTarget)} aria-haspopup="dialog" aria-expanded={activePanel === "info"} className={actionClass}><SlidersHorizontal size={17} aria-hidden="true" />Edit info</button>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 bottom-14 flex items-center justify-between gap-4 text-white"><span className="flex size-11 items-center justify-center rounded-full bg-black/20"><RotateCcw size={22} /></span><span className="flex size-14 items-center justify-center rounded-full bg-black/20"><X size={27} /></span><span className="flex size-14 items-center justify-center rounded-full bg-black/20"><BookOpen size={29} /></span><span className="flex size-11 items-center justify-center rounded-full bg-black/20"><MessageCircle size={22} /></span></div>
        <button ref={detailsButtonRef} type="button" onClick={() => setDetailsOpen(true)} aria-haspopup="dialog" aria-expanded={detailsOpen} className="absolute inset-x-0 bottom-2 mx-auto flex min-h-11 w-fit items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-white"><ChevronUp size={17} aria-hidden="true" />View full profile</button>
      </article>
      <ProfileDetails profile={profile} open={detailsOpen} onOpenChange={setDetailsOpen} returnFocusRef={detailsButtonRef} />
    </>
  );
}

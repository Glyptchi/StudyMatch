"use client";

import { profileLabel } from "@/lib/profile-labels";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { GraduationCap, X } from "lucide-react";
import { getAge, type Profile } from "@/lib/profile-data";
import { ProfileGallery } from "@/components/profile-gallery";

function Tags({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="py-6">
      <h3 className="mb-3 text-base font-semibold">{title}</h3>
      {items.length ? <div className="flex flex-wrap gap-2">{items.map(item => <span key={item} className="rounded-full border border-primary/15 bg-secondary/30 px-3 py-2 text-sm font-medium">{profileLabel(item)}</span>)}</div> : <p className="text-sm text-muted-foreground">Not added yet.</p>}
    </section>
  );
}

export function ProfileDetails({ profile, open, onOpenChange, returnFocusRef, actions }: {
  profile: Omit<Profile, "schoolId" | "majorId" | "preview">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  actions?: ReactNode;
}) {
  const [today, setToday] = useState("");
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const date = new Date();
    setToday(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`);
  }, []);
  const age = getAge(profile.birthDate, today);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup finalFocus={returnFocusRef} style={{ height: "min(92dvh, 920px)" }} className="fixed bottom-0 left-1/2 z-[80] flex w-full max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-t-3xl bg-card text-foreground shadow-xl outline-none transition duration-200 ease-out data-starting-style:translate-y-full data-ending-style:translate-y-full motion-reduce:transition-none sm:bottom-4 sm:rounded-3xl">
          <div className="shrink-0 border-b border-border px-6 pb-5 pt-2">
            <div aria-hidden="true" onPointerDown={event => { dragStart.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerUp={event => { const start = dragStart.current; if (start && event.clientY - start.y > 60 && event.clientY - start.y > Math.abs(event.clientX - start.x)) onOpenChange(false); dragStart.current = null; }} onPointerCancel={() => { dragStart.current = null; }} style={{ touchAction: "none" }} className="mx-auto flex h-7 w-24 cursor-grab items-center justify-center"><span className="h-1 w-10 rounded-full bg-border" /></div>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0"><Dialog.Title className="text-2xl font-bold tracking-tight wrap-anywhere">{profile.name || "Profile"}{age !== null && <span className="font-normal text-muted-foreground">, {age}</span>}</Dialog.Title></div>
              <Dialog.Close aria-label="Close profile details" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted hover:bg-secondary"><X size={21} aria-hidden="true" /></Dialog.Close>
            </div>
          </div>
          <div data-profile-details-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
            <div className="divide-y divide-border">
              <section className="py-6"><h3 className="mb-3 text-base font-semibold">About me</h3><p className="text-base leading-relaxed whitespace-pre-wrap wrap-anywhere">{profile.bio || "No bio shared yet."}</p></section>
              <section className="py-6"><h3 className="mb-4 flex items-center gap-2 text-base font-semibold"><GraduationCap size={20} className="text-primary" aria-hidden="true" />Education</h3><dl className="space-y-3">{[["Education level", profileLabel(profile.education)], ["School / university", profile.school], ["Major", profile.major]].map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 text-base font-medium wrap-anywhere">{value || "Not added yet"}</dd></div>)}</dl></section>
              <section className="py-6"><h3 className="mb-2 text-base font-semibold">Stories & achievements</h3><p className="mb-5 text-sm leading-relaxed text-muted-foreground">Experiences, projects, and moments from my learning journey.</p><ProfileGallery stories={profile.stories} /></section>
              <Tags title="Goals on StudyMatch" items={profile.purposes} />
              <Tags title="Hobbies & interests" items={profile.hobbies} />
              <Tags title="I can help with" items={profile.skills} />
              <Tags title="I want to learn" items={profile.goals} />
            </div>
          </div>
          {actions && <div className="shrink-0 border-t border-border bg-card px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{actions}</div>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

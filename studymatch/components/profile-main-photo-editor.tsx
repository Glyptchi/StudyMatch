"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { AddMediaButton } from "@/components/profile-media-picker";
import { saveProfileMedia } from "@/lib/browser-store";

export function ProfileMainPhotoEditor({ photo, storyCount }: { photo: string; storyCount: number }) {
  const [error, setError] = useState("");
  return (
    <section id="photo" className="space-y-4 pb-7">
      <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Main Swipe photo</h2><span className="text-sm text-muted-foreground">{photo ? 1 : 0} / 1 photo</span></div>
      <p className="text-sm leading-relaxed text-muted-foreground">Your main photo is separate from your stories. It appears on your Swipe card and profile avatar.</p>
      <div className="flex items-start gap-5">
        <div className="relative flex h-44 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-primary">{photo ? <Image src={photo} alt="Your main Swipe photo" fill sizes="128px" unoptimized className="object-cover object-[50%_20%]" /> : <Camera size={36} strokeWidth={1.5} aria-hidden="true" />}</div>
        <div className="min-w-0 flex-1"><AddMediaButton kind="photo" storyCount={storyCount} className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground">{photo ? "Change photo" : "Add photo"}</AddMediaButton>{photo && <button type="button" onClick={() => { if (!saveProfileMedia({ photo: "" })) setError("Couldn't delete the photo. Please try again."); else setError(""); }} className="mt-3 block min-h-11 text-sm font-semibold text-muted-foreground underline underline-offset-4">Remove main photo</button>}</div>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}

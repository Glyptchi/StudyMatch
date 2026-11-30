"use client";

import Link from "next/link";
import { Camera, Images } from "lucide-react";
import { LoadingState } from "@/components/loading-state";
import { AddMediaButton } from "@/components/profile-media-picker";
import { useProfile } from "@/lib/browser-store";

export default function ProfileMediaPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold tracking-tight">Add media</h1>
      <p className="mt-2 mb-6 text-base leading-relaxed text-muted-foreground">Choose a photo type, then use your camera or select from your gallery.</p>
      {isReady ? <div className="space-y-3"><AddMediaButton kind="photo" storyCount={profile.stories.length} className="flex min-h-20 w-full items-center gap-3 rounded-2xl border border-border p-4 text-left font-semibold"><Camera size={24} className="text-primary" aria-hidden="true" />Profile / preview photo</AddMediaButton><AddMediaButton kind="stories" storyCount={profile.stories.length} className="flex min-h-20 w-full items-center gap-3 rounded-2xl border border-border p-4 text-left font-semibold"><Images size={24} className="text-primary" aria-hidden="true" />Stories / experiences</AddMediaButton></div> : <LoadingState label="Loading media…" />}
      <Link href="/profil/edit" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Edit and preview profile</Link>
    </div>
  );
}

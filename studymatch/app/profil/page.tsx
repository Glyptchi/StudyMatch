"use client";

import Link from "next/link";
import Image from "next/image";
import { Camera, Image as ImageIcon, Pencil, UserRound } from "lucide-react";
import { getInitials, useProfile } from "@/lib/browser-store";
import { getAge } from "@/lib/profile-data";
import { LoadingState } from "@/components/loading-state";
import { AddMediaButton } from "@/components/profile-media-picker";

export default function ProfilPage() {
  const { profile, isReady } = useProfile();
  const date = isReady ? new Date() : null;
  const today = date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` : "";
  const age = isReady ? getAge(profile.birthDate, today) : null;
  const education = [profile.major, profile.school].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-9 flex items-center justify-between">
        <h1 className="text-lg font-semibold">My profile</h1>
      </div>
      {!isReady ? <LoadingState label="Loading profile…" /> : (
        <div className="flex flex-col items-center pb-8 text-center">
          <div className="relative">
            <div className="relative flex size-40 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-secondary text-5xl font-bold text-secondary-foreground ring-4 ring-primary ring-offset-4 ring-offset-card lg:size-48 lg:text-6xl">
              {profile.photo ? <Image src={profile.photo} alt={`Profile photo of ${profile.name || "you"}`} fill sizes="192px" unoptimized className="object-cover object-[50%_20%]" /> : profile.name ? getInitials(profile.name) : <UserRound size={64} strokeWidth={1.5} aria-hidden="true" />}
            </div>
          </div>
          <h2 className="mt-7 max-w-full text-3xl font-bold tracking-tight wrap-anywhere">{profile.name || "Complete your profile"}{age !== null && <span className="font-normal text-muted-foreground">, {age}</span>}</h2>
          {education && <p className="mt-3 max-w-full text-sm leading-relaxed text-muted-foreground wrap-anywhere">{education}</p>}
          <div role="group" aria-label="Profile actions" className="mt-7 grid w-full max-w-xs grid-cols-3 items-end gap-4">
            <div className="flex flex-col items-center"><Link href="/profil/pratinjau" aria-label="Edit preview" className="flex size-14 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm hover:bg-secondary/30"><ImageIcon size={25} aria-hidden="true" /></Link><span className="mt-2 min-h-10 text-sm font-medium">Edit preview</span></div>
            <div className="flex flex-col items-center"><Link href="/profil/edit" aria-label="Edit profile" className="flex size-20 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg shadow-accent/20 hover:bg-accent/85"><Pencil size={32} aria-hidden="true" /></Link><span className="mt-2 min-h-10 text-sm font-semibold">Edit profile</span></div>
            <div className="flex flex-col items-center"><AddMediaButton storyCount={profile.stories.length} ariaLabel="Add media" className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/70"><Camera size={25} aria-hidden="true" /></AddMediaButton><span className="mt-2 min-h-10 text-sm font-medium">Add media</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

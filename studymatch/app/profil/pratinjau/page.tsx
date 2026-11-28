"use client";

import Link from "next/link";
import { ProfilePreview } from "@/components/profile-preview";
import { useProfile } from "@/lib/browser-store";

export default function ProfilePreviewPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/profil/edit#preview" className="mb-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Kembali ke Edit Profil</Link>
      <h1 className="mb-5 text-2xl font-bold tracking-tight">Pratinjau profilmu</h1>
      {isReady ? <ProfilePreview profile={profile} /> : <p role="status" className="py-12 text-center text-muted-foreground">Memuat pratinjau…</p>}
    </div>
  );
}

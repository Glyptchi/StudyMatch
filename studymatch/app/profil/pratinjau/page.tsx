"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoadingState } from "@/components/loading-state";
import { ProfilePreviewEditor } from "@/components/profile-preview-editor";
import { useProfile } from "@/lib/browser-store";

export default function ProfilePreviewPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 flex items-center gap-2"><Link href="/profil" aria-label="Kembali ke profil" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-secondary/30"><ArrowLeft size={22} aria-hidden="true" /></Link><h1 className="min-w-0 flex-1 text-2xl font-bold tracking-tight">Atur preview</h1><button type="submit" form="preview-settings-form" disabled={!isReady} className="min-h-11 px-2 text-sm font-semibold text-primary">Selesai</button></div>
      {isReady ? <ProfilePreviewEditor profile={profile} /> : <LoadingState label="Memuat pratinjau…" />}
    </div>
  );
}

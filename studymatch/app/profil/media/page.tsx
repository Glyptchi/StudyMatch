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
      <h1 className="text-2xl font-bold tracking-tight">Tambah media</h1>
      <p className="mt-2 mb-6 text-base leading-relaxed text-muted-foreground">Pilih jenis media, lalu ambil foto dengan kamera atau pilih dari galeri.</p>
      {isReady ? <div className="space-y-3"><AddMediaButton kind="photo" storyCount={profile.stories.length} className="flex min-h-20 w-full items-center gap-3 rounded-2xl border border-border p-4 text-left font-semibold"><Camera size={24} className="text-primary" aria-hidden="true" />Foto profil / preview</AddMediaButton><AddMediaButton kind="stories" storyCount={profile.stories.length} className="flex min-h-20 w-full items-center gap-3 rounded-2xl border border-border p-4 text-left font-semibold"><Images size={24} className="text-primary" aria-hidden="true" />Cerita / pengalaman</AddMediaButton></div> : <LoadingState label="Memuat media…" />}
      <Link href="/profil/edit" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Edit dan pratinjau profil</Link>
    </div>
  );
}

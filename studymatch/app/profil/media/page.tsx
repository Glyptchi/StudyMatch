"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Upload } from "lucide-react";
import { ProfileStoriesEditor } from "@/components/profile-stories-editor";
import { saveProfileMedia, useProfile } from "@/lib/browser-store";
import type { Profile } from "@/lib/profile-data";
import { prepareProfilePhoto } from "@/lib/profile-photo";

type ProfileMedia = Pick<Profile, "photo" | "stories">;

function MediaEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProfileMedia>(() => ({ photo: profile.photo, stories: profile.stories }));
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [isPhotoProcessing, setIsPhotoProcessing] = useState(false);
  const [isStoriesProcessing, setIsStoriesProcessing] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const busy = isPhotoProcessing || isStoriesProcessing;

  function update<K extends keyof ProfileMedia>(field: K, value: ProfileMedia[K]) {
    setDraft(current => ({ ...current, [field]: value }));
    setError("");
  }

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError("");
    setIsPhotoProcessing(true);
    try {
      update("photo", await prepareProfilePhoto(file));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "Foto belum bisa diproses. Coba lagi, ya.");
    } finally {
      setIsPhotoProcessing(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!saveProfileMedia(draft)) {
      setError("Media belum bisa disimpan. Coba foto yang lebih kecil atau periksa ruang penyimpanan browser.");
      return;
    }
    router.push("/profil");
  }

  return (
    <form onSubmit={submit} className="relative" aria-labelledby="profile-media-title">
      <div className="divide-y divide-border">
        <section id="photo" className="space-y-4 pb-7">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Foto utama Swipe</h2><span className="shrink-0 text-sm text-muted-foreground">{draft.photo ? 1 : 0} / 1 foto</span></div>
          <p className="text-sm leading-relaxed text-muted-foreground">Satu foto untuk kartu Swipe dan avatar profilmu. Mengunggah foto baru akan mengganti foto utama yang lama.</p>
          <div className="flex items-start gap-5">
            <div className="relative flex h-44 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-primary">
              {draft.photo ? <Image src={draft.photo} alt="Pratinjau foto utama Swipe" fill sizes="128px" unoptimized className="object-cover object-[50%_20%]" /> : <Camera size={36} strokeWidth={1.5} aria-hidden="true" />}
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              <input ref={photoInputRef} id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" multiple={false} onChange={uploadPhoto} disabled={busy} aria-label="Pilih foto utama Swipe" aria-describedby="photo-help" className="sr-only" tabIndex={-1} />
              <button type="button" onClick={() => photoInputRef.current?.click()} disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/70 disabled:cursor-wait disabled:opacity-50">{!isPhotoProcessing && <Upload size={17} aria-hidden="true" />}{isPhotoProcessing ? "Memproses…" : draft.photo ? "Ganti foto" : "Upload foto"}</button>
              {draft.photo && <button type="button" onClick={() => { update("photo", ""); setPhotoError(""); }} disabled={busy} className="block min-h-11 text-sm font-semibold text-muted-foreground underline underline-offset-4 disabled:opacity-50">Hapus foto utama</button>}
              <p id="photo-help" className="text-sm leading-relaxed text-muted-foreground">JPG, PNG, atau WebP. Maksimal 10 MB. Foto vertikal akan terlihat lebih pas.</p>
            </div>
          </div>
          {isPhotoProcessing && <p role="status" className="text-sm text-primary">Menyiapkan foto utama…</p>}
          {photoError && <p role="alert" className="text-sm text-destructive">{photoError}</p>}
          <p className="text-sm text-muted-foreground">Foto utama terpisah dari enam foto cerita dan pengalamanmu.</p>
        </section>
        <ProfileStoriesEditor stories={draft.stories} onChange={stories => update("stories", stories)} onBusyChange={setIsStoriesProcessing} />
      </div>
      <div className="sticky bottom-0 z-20 border-t border-border bg-card pt-4 pb-2">
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        <div className="flex gap-3">
          <Link href="/profil" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-input px-5 text-sm font-semibold hover:bg-background">Batal</Link>
          <button type="submit" disabled={busy} className="min-h-12 flex-1 rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85 disabled:cursor-wait disabled:opacity-50">Simpan media</button>
        </div>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">Media disimpan di browser ini.</p>
      </div>
    </form>
  );
}

export default function ProfileMediaPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8"><h1 id="profile-media-title" className="text-2xl font-bold tracking-tight lg:text-3xl">Media profil</h1><p className="mt-2 text-base leading-relaxed text-muted-foreground">Atur foto utama Swipe, lalu bagikan cerita dan pengalaman lewat galerimu.</p></div>
      {isReady ? <MediaEditor profile={profile} /> : <p role="status" className="py-12 text-center text-muted-foreground">Memuat media…</p>}
    </div>
  );
}

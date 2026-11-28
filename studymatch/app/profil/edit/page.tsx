"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, ChevronDown, Upload } from "lucide-react";
import { ProfileChoices } from "@/components/profile-choices";
import { ProfileStoriesEditor } from "@/components/profile-stories-editor";
import { saveProfile, useProfile } from "@/lib/browser-store";
import { educationLevels, hobbyOptions, purposeOptions, subjectOptions, type Profile } from "@/lib/profile-data";
import { prepareProfilePhoto } from "@/lib/profile-photo";

const inputClass = "min-h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

function ProfileEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Profile>(() => ({ ...profile }));
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [isPhotoProcessing, setIsPhotoProcessing] = useState(false);
  const [isStoriesProcessing, setIsStoriesProcessing] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  function update<K extends keyof Profile>(field: K, value: Profile[K]) {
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
    if (isPhotoProcessing || isStoriesProcessing) return;
    if (!draft.name.trim()) {
      setError("Isi namamu dulu, ya.");
      return;
    }
    if (!saveProfile(draft)) {
      setError("Profil belum bisa disimpan di browser. Coba foto yang lebih kecil atau periksa ruang penyimpanan browser.");
      return;
    }
    router.push("/profil");
  }

  return (
    <form onSubmit={submit} className="relative" aria-labelledby="edit-profile-title">
      <div className="divide-y divide-border">
        <section id="photo" className="space-y-4 pb-7">
          <div>
            <h2 className="text-lg font-semibold">Foto profil</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Pilih foto utama untuk profil Swipe kamu. Foto vertikal akan terlihat lebih pas.</p>
          </div>
          <div className="flex items-start gap-5">
            <div className="relative flex h-44 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-primary">
              {draft.photo ? <Image src={draft.photo} alt="Pratinjau foto profilmu" fill sizes="128px" unoptimized className="object-cover object-[50%_20%]" /> : <Camera size={36} strokeWidth={1.5} aria-hidden="true" />}
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              <input ref={photoInputRef} id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} disabled={isPhotoProcessing} aria-label="Pilih foto profil" aria-describedby="photo-help" className="sr-only" tabIndex={-1} />
              <button type="button" onClick={() => photoInputRef.current?.click()} disabled={isPhotoProcessing} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/70 disabled:cursor-wait disabled:opacity-50">{!isPhotoProcessing && <Upload size={17} aria-hidden="true" />}{isPhotoProcessing ? "Memproses…" : draft.photo ? "Ganti foto" : "Upload foto"}</button>
              {draft.photo && <button type="button" onClick={() => { update("photo", ""); setPhotoError(""); }} disabled={isPhotoProcessing} className="block min-h-11 text-sm font-semibold text-muted-foreground underline underline-offset-4 disabled:opacity-50">Hapus foto</button>}
              <p id="photo-help" className="text-sm leading-relaxed text-muted-foreground">JPG, PNG, atau WebP. Maksimal 10 MB.</p>
            </div>
          </div>
          {isPhotoProcessing && <p role="status" className="text-sm text-primary">Menyiapkan foto profilmu…</p>}
          {photoError && <p role="alert" className="text-sm text-destructive">{photoError}</p>}
        </section>
        <section className="space-y-5 py-7">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">Nama panggilan</label>
            <input id="name" name="name" value={draft.name} onChange={event => update("name", event.target.value)} required maxLength={60} autoComplete="given-name" placeholder="Kamu ingin dipanggil siapa?" className={inputClass} />
          </div>
          <div>
            <label htmlFor="bio" className="mb-2 block text-sm font-semibold">Tentang aku <span className="font-normal text-muted-foreground">(opsional)</span></label>
            <textarea id="bio" name="bio" value={draft.bio} onChange={event => update("bio", event.target.value)} maxLength={300} rows={4} placeholder="Ceritakan dirimu dan teman belajar seperti apa yang kamu cari." aria-describedby="bio-count" className={`${inputClass} resize-y leading-relaxed`} />
            <p id="bio-count" className="mt-2 text-right text-sm text-muted-foreground">{draft.bio.length}/300</p>
          </div>
        </section>
        <section id="education" className="space-y-5 py-7">
          <h2 className="text-lg font-semibold">Pendidikan</h2>
          <div>
            <label htmlFor="education-level" className="mb-2 block text-sm font-semibold">Jenjang pendidikan</label>
            <div className="relative">
              <select id="education-level" name="education" value={draft.education} onChange={event => update("education", event.target.value)} className={`${inputClass} appearance-none pr-10`}>
                <option value="">Pilih jenjangmu (opsional)</option>
                {educationLevels.map(level => <option key={level} value={level}>{level}</option>)}
              </select>
              <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute top-4 right-4 text-muted-foreground" />
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div><label htmlFor="school" className="mb-2 block text-sm font-semibold">Sekolah / kampus</label><input id="school" name="school" value={draft.school} onChange={event => update("school", event.target.value)} maxLength={120} autoComplete="organization" placeholder="Nama tempat belajarmu" className={inputClass} /></div>
            <div><label htmlFor="major" className="mb-2 block text-sm font-semibold">Jurusan</label><input id="major" name="major" value={draft.major} onChange={event => update("major", event.target.value)} maxLength={100} placeholder="Contoh: Informatika" className={inputClass} /></div>
          </div>
        </section>
        <section className="py-7"><ProfileChoices label="Tujuan di StudyMatch" name="purposes" options={purposeOptions} selected={draft.purposes} onChange={values => update("purposes", values)} /></section>
        <section className="py-7"><ProfileChoices label="Hobi & minat" name="hobbies" options={hobbyOptions} selected={draft.hobbies} onChange={values => update("hobbies", values)} /></section>
        <section className="py-7"><ProfileChoices label="Yang bisa aku bantu" name="skills" options={subjectOptions} selected={draft.skills} onChange={values => update("skills", values)} /></section>
        <section className="py-7"><ProfileChoices label="Ingin belajar" name="goals" options={subjectOptions} selected={draft.goals} onChange={values => update("goals", values)} /></section>
        <ProfileStoriesEditor stories={draft.stories} onChange={stories => update("stories", stories)} onBusyChange={setIsStoriesProcessing} />
      </div>
      <div className="sticky bottom-0 z-20 border-t border-border bg-card pt-4 pb-2">
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        <div className="flex gap-3">
          <Link href="/profil" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-input px-5 text-sm font-semibold hover:bg-background">Batal</Link>
          <button type="submit" disabled={isPhotoProcessing || isStoriesProcessing} className="min-h-12 flex-1 rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85 disabled:cursor-wait disabled:opacity-50">Simpan perubahan</button>
        </div>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">Perubahan disimpan di browser ini.</p>
      </div>
    </form>
  );
}

export default function EditProfilPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 id="edit-profile-title" className="text-2xl font-bold tracking-tight lg:text-3xl">Edit profil</h1>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Jadi dirimu sendiri. Ubah detailnya kapan saja.</p>
      </div>
      {isReady ? <ProfileEditor profile={profile} /> : <p role="status" className="py-12 text-center text-muted-foreground">Memuat profil…</p>}
    </div>
  );
}

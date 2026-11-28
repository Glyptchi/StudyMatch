"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { ProfileChoices } from "@/components/profile-choices";
import { ProfileStoriesEditor } from "@/components/profile-stories-editor";
import { ProfileMainPhotoEditor } from "@/components/profile-main-photo-editor";
import { ProfilePreview } from "@/components/profile-preview";
import { saveProfile, useProfile } from "@/lib/browser-store";
import { educationLevels, hobbyOptions, purposeOptions, subjectOptions, type Profile } from "@/lib/profile-data";

type ProfileFields = Pick<Profile, "name" | "bio" | "education" | "school" | "major" | "purposes" | "hobbies" | "skills" | "goals">;

const inputClass = "min-h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

function ProfileEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProfileFields>(() => ({
    name: profile.name, bio: profile.bio, education: profile.education, school: profile.school,
    major: profile.major, purposes: profile.purposes, hobbies: profile.hobbies, skills: profile.skills, goals: profile.goals,
  }));
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"edit" | "preview">(() => typeof window !== "undefined" && window.location.hash === "#preview" ? "preview" : "edit");
  function changeTab(next: "edit" | "preview", section: string = next) {
    setTab(next);
    window.history.replaceState(window.history.state, "", `#${section}`);
    if (section !== next) requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ block: "start" }));
  }
  function update<K extends keyof ProfileFields>(field: K, value: ProfileFields[K]) {
    setDraft(current => ({ ...current, [field]: value }));
    setError("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim()) {
      changeTab("edit");
      setError("Isi namamu dulu, ya.");
      return;
    }
    if (!saveProfile({ ...profile, ...draft })) {
      setError("Profil belum bisa disimpan di browser. Coba lagi, ya.");
      return;
    }
    router.push("/profil");
  }

  return (
    <>
      <div role="tablist" aria-label="Tampilan edit profil" className="mb-6 grid grid-cols-2 border-b border-border">
        <button id="profile-tab-edit" type="button" role="tab" aria-selected={tab === "edit"} aria-controls="profile-edit-panel" onClick={() => changeTab("edit")} className={`min-h-12 border-b-2 text-base font-semibold ${tab === "edit" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>Edit</button>
        <button id="profile-tab-preview" type="button" role="tab" aria-selected={tab === "preview"} aria-controls="profile-preview-panel" onClick={() => changeTab("preview")} className={`min-h-12 border-b-2 text-base font-semibold ${tab === "preview" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>Pratinjau</button>
      </div>
      <form id="edit-profile-form" onSubmit={submit} noValidate className="relative" aria-labelledby="edit-profile-title">
      <div id="profile-edit-panel" role="tabpanel" aria-labelledby="profile-tab-edit" hidden={tab !== "edit"} className="divide-y divide-border">
        <ProfileMainPhotoEditor photo={profile.photo} storyCount={profile.stories.length} />
        <ProfileStoriesEditor stories={profile.stories} />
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
      </div>
      <div id="profile-preview-panel" role="tabpanel" aria-labelledby="profile-tab-preview" hidden={tab !== "preview"} className="pb-7"><ProfilePreview profile={{ ...profile, ...draft }} onEditPhoto={() => changeTab("edit", "photo")} /></div>
      <div className="border-t border-border bg-card pt-4 pb-2">
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        <div className="flex gap-3">
          <Link href="/profil" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-input px-5 text-sm font-semibold hover:bg-background">Batal</Link>
          <button type="submit" className="min-h-12 flex-1 rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85">Simpan perubahan</button>
        </div>
      </div>
    </form>
    </>
  );
}

export default function EditProfilPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 id="edit-profile-title" className="text-2xl font-bold tracking-tight lg:text-3xl">Edit profil</h1>
        <button type="submit" form="edit-profile-form" disabled={!isReady} className="min-h-11 px-3 text-sm font-semibold text-primary">Selesai</button>
      </div>
      {isReady ? <ProfileEditor profile={profile} /> : <p role="status" className="py-12 text-center text-muted-foreground">Memuat profil…</p>}
    </div>
  );
}

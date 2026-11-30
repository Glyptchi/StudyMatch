"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EducationFields } from "@/components/education-fields";
import type { EducationValue } from "@/lib/education-options";
import { LoadingState } from "@/components/loading-state";
import { ProfileChoices } from "@/components/profile-choices";
import { SubjectChoices } from "@/components/subject-choices";
import { ProfileStoriesEditor } from "@/components/profile-stories-editor";
import { ProfileMainPhotoEditor } from "@/components/profile-main-photo-editor";
import { saveProfile, syncProfileToSupabase, useProfile } from "@/lib/browser-store";
import { hobbyOptions, purposeOptions, subjectOptions, type CustomProfileTag, type CustomSubjectField, type Profile } from "@/lib/profile-data";

type ProfileFields = Pick<Profile, "name" | "bio" | "education" | "school" | "schoolId" | "major" | "majorId" | "purposes" | "hobbies" | "skills" | "goals" | "customTags">;

const inputClass = "min-h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

function ProfileEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProfileFields>(() => ({
    name: profile.name, bio: profile.bio, education: profile.education, school: profile.school,
    schoolId: profile.schoolId, major: profile.major, majorId: profile.majorId, purposes: profile.purposes, hobbies: profile.hobbies, skills: profile.skills, goals: profile.goals, customTags: profile.customTags ?? [],
  }));
  const [error, setError] = useState("");
  function update<K extends keyof ProfileFields>(field: K, value: ProfileFields[K]) {
    setDraft(current => ({ ...current, [field]: value }));
    setError("");
  }
  function updateSubjects(field: CustomSubjectField, values: string[], tags: CustomProfileTag[]) {
    setDraft(current => ({ ...current, [field]: values, customTags: [...(current.customTags ?? []).filter(tag => tag.field !== field), ...tags] }));
    setError("");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Please enter your name.");
      document.getElementById("name")?.focus();
      return;
    }
    if (!saveProfile({ ...profile, ...draft })) {
      setError("Your profile couldn't be saved in this browser. Please try again.");
      return;
    }
    if (await syncProfileToSupabase() === "failed") {
      setError("Your changes are saved on this device, but couldn't sync to Supabase. Apply the profiles SQL setup, then try again.");
      return;
    }
    router.push("/profil");
  }

  return (
    <form id="edit-profile-form" onSubmit={submit} noValidate className="relative" aria-labelledby="edit-profile-title">
      <div className="divide-y divide-border">
        <ProfileMainPhotoEditor photo={profile.photo} storyCount={profile.stories.length} />
        <ProfileStoriesEditor stories={profile.stories} />
        <section className="space-y-5 py-7">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">Preferred name</label>
            <input id="name" name="name" value={draft.name} onChange={event => update("name", event.target.value)} required maxLength={60} autoComplete="given-name" placeholder="What should we call you?" className={inputClass} />
          </div>
          <div>
            <label htmlFor="bio" className="mb-2 block text-sm font-semibold">About me <span className="font-normal text-muted-foreground">(optional)</span></label>
            <textarea id="bio" name="bio" value={draft.bio} onChange={event => update("bio", event.target.value)} maxLength={300} rows={4} placeholder="Tell us about yourself and the kind of study partner you're looking for." aria-describedby="bio-count" className={`${inputClass} resize-y leading-relaxed`} />
            <p id="bio-count" className="mt-2 text-right text-sm text-muted-foreground">{draft.bio.length}/300</p>
          </div>
        </section>
        <section id="education" className="space-y-3 py-6">
          <h2 className="text-lg font-semibold">Education</h2>
          <EducationFields value={draft} onChange={(education: EducationValue) => { setDraft(current => ({ ...current, ...education })); setError(""); }} />
        </section>
        <section className="py-7"><ProfileChoices label="Goals on StudyMatch" name="purposes" options={purposeOptions} selected={draft.purposes} onChange={values => update("purposes", values)} /></section>
        <section className="py-7"><ProfileChoices label="Hobbies & interests" name="hobbies" options={hobbyOptions} selected={draft.hobbies} onChange={values => update("hobbies", values)} /></section>
        <section className="py-7"><SubjectChoices label="I can help with" name="skills" options={subjectOptions} selected={draft.skills} customTags={draft.customTags ?? []} onChange={(values, tags) => updateSubjects("skills", values, tags)} /></section>
        <section className="py-7"><SubjectChoices label="I want to learn" name="goals" options={subjectOptions} selected={draft.goals} customTags={draft.customTags ?? []} onChange={(values, tags) => updateSubjects("goals", values, tags)} /></section>
      </div>
      <div className="border-t border-border bg-card pt-4 pb-2">
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        <div className="flex gap-3">
          <Link href="/profil" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-input px-5 text-sm font-semibold hover:bg-background">Cancel</Link>
          <button type="submit" className="min-h-12 flex-1 rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85">Save changes</button>
        </div>
      </div>
    </form>
  );
}

export default function EditProfilPage() {
  const { profile, isReady } = useProfile();
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 id="edit-profile-title" className="text-2xl font-bold tracking-tight lg:text-3xl">Edit profile</h1>
        <button type="submit" form="edit-profile-form" disabled={!isReady} className="min-h-11 px-3 text-sm font-semibold text-primary">Done</button>
      </div>
      {isReady ? <ProfileEditor profile={profile} /> : <LoadingState label="Loading profile…" />}
    </div>
  );
}

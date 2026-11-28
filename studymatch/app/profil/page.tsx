"use client";

import Link from "next/link";
import Image from "next/image";
import { Camera, GraduationCap, ImagePlus, Pencil, UserRound } from "lucide-react";
import { getInitials, useProfile } from "@/lib/browser-store";
import { getAge } from "@/lib/profile-data";
import { ProfileGallery } from "@/components/profile-gallery";
import { AddMediaButton } from "@/components/profile-media-picker";

function ProfileInterests({ title, items, emptyText, section }: { title: string; items: string[]; emptyText: string; section: string }) {
  return (
    <section className="py-6">
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      {items.length ? (
        <div className="flex flex-wrap gap-2">
          {items.map(item => <span key={item} className="rounded-full border border-primary/20 bg-secondary/30 px-4 py-2 text-sm font-medium text-foreground">{item}</span>)}
        </div>
      ) : <Link href={`/profil/edit#${section}`} className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4">{emptyText}</Link>}
    </section>
  );
}

export default function ProfilPage() {
  const { profile, isReady } = useProfile();
  const date = isReady ? new Date() : null;
  const today = date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}` : "";
  const age = isReady ? getAge(profile.birthDate, today) : null;
  const education = [profile.major, profile.school].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-9 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Profil saya</h1>
        <span className="text-sm text-muted-foreground">Ini kamu di StudyMatch.</span>
      </div>
      {!isReady ? <p role="status" className="py-16 text-center text-muted-foreground">Memuat profil…</p> : (
        <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-16">
          <div className="flex flex-col items-center pb-8 text-center lg:sticky lg:top-2 lg:pb-0">
            <div className="relative">
              <div className="relative flex size-40 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-secondary text-5xl font-bold text-secondary-foreground ring-4 ring-primary ring-offset-4 ring-offset-card lg:size-48 lg:text-6xl">
                {profile.photo ? <Image src={profile.photo} alt={`Foto profil ${profile.name || "kamu"}`} fill sizes="192px" unoptimized className="object-cover object-[50%_20%]" /> : profile.name ? getInitials(profile.name) : <UserRound size={64} strokeWidth={1.5} aria-hidden="true" />}
              </div>
              <AddMediaButton kind="photo" storyCount={profile.stories.length} ariaLabel="Ubah foto profil" className="absolute right-0 bottom-0 flex size-12 items-center justify-center rounded-full border-4 border-card bg-accent text-accent-foreground shadow-sm hover:bg-accent/85"><Camera size={18} aria-hidden="true" /></AddMediaButton>
            </div>
            <h2 className="mt-7 max-w-full text-3xl font-bold tracking-tight wrap-anywhere">{profile.name || "Lengkapi profilmu"}{age !== null && <span className="font-normal text-muted-foreground">, {age}</span>}</h2>
            {education && <p className="mt-3 max-w-full text-sm leading-relaxed text-muted-foreground wrap-anywhere">{education}</p>}
            <div className="mt-6 flex w-full max-w-sm gap-3">
              <Link href="/profil/edit" className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-3 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent/85"><Pencil size={17} className="shrink-0" aria-hidden="true" />Edit profil</Link>
              <AddMediaButton storyCount={profile.stories.length} className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-secondary px-3 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/70"><ImagePlus size={17} className="shrink-0" aria-hidden="true" />Tambah media</AddMediaButton>
            </div>
            <Link href="/profil/edit#preview" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Lihat tampilan Swipe</Link>
            <p className="mt-4 max-w-64 text-sm leading-relaxed text-muted-foreground">Ceritakan dirimu. Teman belajar yang cocok berawal dari kenalan.</p>
          </div>

          <div className="min-w-0 divide-y divide-border border-t border-border lg:border-t-0">
            <section className="py-6 lg:pt-0">
              <h3 className="mb-3 text-lg font-semibold">Tentang aku</h3>
              {profile.bio ? <p className="text-base leading-relaxed whitespace-pre-wrap text-foreground/80 wrap-anywhere">{profile.bio}</p> : <Link href="/profil/edit#bio" className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4">Tambahkan cerita singkat tentang dirimu</Link>}
            </section>
            <section className="py-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold"><GraduationCap size={21} className="text-primary" aria-hidden="true" />Pendidikan</h3>
              {profile.education || profile.school || profile.major ? (
                <dl className="space-y-4">
                  {[["Jenjang", profile.education], ["Sekolah / kampus", profile.school], ["Jurusan", profile.major]].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 font-medium wrap-anywhere">{value}</dd></div>)}
                </dl>
              ) : <Link href="/profil/edit#education" className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4">Tambahkan pendidikanmu</Link>}
            </section>
            <ProfileInterests title="Tujuan di StudyMatch" items={profile.purposes} emptyText="Tambahkan tujuanmu di StudyMatch" section="purposes" />
            <ProfileInterests title="Hobi & minat" items={profile.hobbies} emptyText="Tambahkan hal yang kamu suka" section="hobbies" />
            <ProfileInterests title="Yang bisa aku bantu" items={profile.skills} emptyText="Tambahkan kemampuanmu" section="skills" />
            <ProfileInterests title="Ingin belajar" items={profile.goals} emptyText="Tambahkan minat belajarmu" section="goals" />
            <section className="py-6"><div className="mb-5 flex items-center justify-between gap-3"><h3 className="text-lg font-semibold">Cerita & pencapaian</h3><Link href="/profil/edit#stories" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Kelola foto</Link></div><ProfileGallery stories={profile.stories} /></section>
          </div>
        </div>
      )}
    </div>
  );
}

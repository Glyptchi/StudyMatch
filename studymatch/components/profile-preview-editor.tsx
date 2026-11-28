"use client";

import { useState, type FormEvent, type SetStateAction } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { ProfilePreview } from "@/components/profile-preview";
import { saveProfilePreview } from "@/lib/browser-store";
import { defaultPreviewSettings, MAX_PREVIEW_TAGS, type Profile, type ProfilePreviewSettings } from "@/lib/profile-data";
import { getPreviewTagGroups, getSelectedPreviewTags, normalizeProfilePreview } from "@/lib/profile-preview";

export function ProfilePreviewEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => normalizeProfilePreview(profile.preview, profile));
  const [error, setError] = useState("");
  const groups = getPreviewTagGroups(profile);
  const selectedTags = getSelectedPreviewTags(profile, draft);
  const options: { key: "showEducation" | "showSchool" | "showBio"; label: string; value: string }[] = [
    { key: "showEducation", label: "Pendidikan", value: profile.major || profile.education },
    { key: "showSchool", label: "Kampus / sekolah", value: profile.school },
    { key: "showBio", label: "Tentang aku", value: profile.bio },
  ];

  function update(next: SetStateAction<ProfilePreviewSettings>) { setDraft(next); setError(""); }
  function toggleTag(tag: string) {
    update(current => {
      const selected = getSelectedPreviewTags(profile, current);
      if (selected.includes(tag)) return { ...current, tags: selected.filter(value => value !== tag) };
      return selected.length < MAX_PREVIEW_TAGS ? { ...current, tags: [...selected, tag] } : current;
    });
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!saveProfilePreview(draft)) { setError("Preview belum bisa disimpan. Coba lagi, ya."); return; }
    router.push("/profil");
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,390px)_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="lg:sticky lg:top-0"><ProfilePreview profile={{ ...profile, preview: draft }} /></div>
      <form id="preview-settings-form" onSubmit={submit} className="mt-5 min-w-0 lg:mt-0">
        <fieldset className="border-t border-border py-5 lg:border-t-0 lg:pt-0">
          <legend className="text-lg font-semibold">Info di kartu</legend>
          <div className="divide-y divide-border">{options.map(option => <label key={option.key} className={`flex min-h-16 items-center justify-between gap-4 py-3 ${option.value ? "cursor-pointer" : "opacity-45"}`}><span className="min-w-0"><span className="block text-sm font-semibold">{option.label}</span><span className="mt-1 block truncate text-sm text-muted-foreground">{option.value || "Belum diisi"}</span></span><input type="checkbox" checked={draft[option.key]} disabled={!option.value} onChange={event => { const checked = event.target.checked; update(current => ({ ...current, [option.key]: checked })); }} aria-label={`Tampilkan ${option.label}`} className="size-5 shrink-0 accent-accent" /></label>)}</div>
        </fieldset>
        <section className="border-t border-border py-5" aria-labelledby="preview-tags-title">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 id="preview-tags-title" className="text-lg font-semibold">Tag di kartu</h2><span aria-live="polite" className="text-sm text-muted-foreground">{selectedTags.length}/{MAX_PREVIEW_TAGS}</span></div>
          {groups.length ? <div className="space-y-4">{groups.map(group => <fieldset key={group.label}><legend className="mb-2 text-sm font-medium text-muted-foreground">{group.label}</legend><div className="flex flex-wrap gap-2">{group.tags.map(tag => {
            const checked = selectedTags.includes(tag);
            return <button key={tag} type="button" role="checkbox" aria-checked={checked} disabled={!checked && selectedTags.length >= MAX_PREVIEW_TAGS} onClick={() => toggleTag(tag)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium disabled:opacity-35 ${checked ? "border-accent bg-accent/20 text-foreground" : "border-input text-foreground/80 hover:border-accent"}`}>{checked && <Check size={15} aria-hidden="true" />}{tag}</button>;
          })}</div></fieldset>)}</div> : <Link href="/profil/edit" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Isi tujuan, hobi, atau keahlian di Edit Profil</Link>}
        </section>
        <div className="border-t border-border pt-4 pb-2">
          {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
          <button type="button" onClick={() => update({ ...defaultPreviewSettings })} className="mb-3 min-h-11 text-sm font-semibold text-primary underline underline-offset-4">Atur ulang</button>
          <div className="flex gap-3"><Link href="/profil" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-input px-5 text-sm font-semibold">Batal</Link><button type="submit" className="min-h-12 flex-1 rounded-2xl bg-accent px-4 py-3 font-semibold text-accent-foreground hover:bg-accent/85">Simpan preview</button></div>
        </div>
      </form>
    </div>
  );
}

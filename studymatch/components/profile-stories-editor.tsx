"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { MAX_PROFILE_STORIES, MAX_STORY_PHOTO_LENGTH, storyCategories, type ProfileStory } from "@/lib/profile-data";
import { prepareProfilePhoto } from "@/lib/profile-photo";

export function ProfileStoriesEditor({ stories, onChange, onBusyChange }: {
  stories: ProfileStory[];
  onChange: (stories: ProfileStory[]) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    const remaining = MAX_PROFILE_STORIES - stories.length;
    const errors: string[] = files.length > remaining ? [`Maksimal ${MAX_PROFILE_STORIES} foto. Hanya ${remaining} foto pertama yang ditambahkan.`] : [];
    setError("");
    setBusy(true);
    onBusyChange(true);
    const added: ProfileStory[] = [];
    try {
      for (const file of files.slice(0, remaining)) {
        try {
          const photo = await prepareProfilePhoto(file, { maxDimension: 960, maxLength: MAX_STORY_PHOTO_LENGTH, quality: 0.74 });
          added.push({ id: globalThis.crypto?.randomUUID?.() ?? `story-${Date.now()}-${Math.random().toString(36).slice(2)}`, photo, title: file.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ").slice(0, 80) || "Cerita baru", category: "Pengalaman", caption: "" });
        } catch (error) {
          errors.push(`${file.name}: ${error instanceof Error ? error.message : "Foto belum bisa diproses."}`);
        }
      }
      if (added.length) onChange([...stories, ...added]);
      setError(errors.join(" "));
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  function update(id: string, patch: Partial<ProfileStory>) {
    onChange(stories.map(story => story.id === id ? { ...story, ...patch } : story));
  }

  return (
    <section id="stories" className="space-y-5 py-7">
      <div>
        <h2 className="text-lg font-semibold">Cerita & pencapaian</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Bagikan pengalaman lomba, sertifikat, karya, atau minat pribadimu. Tambahkan judul dan cerita singkat supaya orang lain tahu konteksnya.</p>
      </div>
      <input ref={inputRef} id="story-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} disabled={busy || stories.length >= MAX_PROFILE_STORIES} aria-label="Pilih foto cerita dan pencapaian" className="sr-only" tabIndex={-1} />
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy || stories.length >= MAX_PROFILE_STORIES} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/70 disabled:opacity-50"><ImagePlus size={18} aria-hidden="true" />{busy ? "Menyiapkan foto…" : "Tambah foto"}</button>
        <span className="shrink-0 text-sm text-muted-foreground">{stories.length} / {MAX_PROFILE_STORIES} foto</span>
      </div>
      <p className="text-sm text-muted-foreground">Bisa pilih beberapa foto sekaligus. JPG, PNG, atau WebP, maksimal 10 MB per foto.</p>
      {busy && <p role="status" className="text-sm text-primary">Memproses foto untuk galerimu…</p>}
      {error && <p role="alert" className="text-sm leading-relaxed text-destructive">{error}</p>}
      <div className="space-y-6">
        {stories.map((story, index) => (
          <fieldset key={story.id} disabled={busy} className="min-w-0 space-y-3 border-t border-border pt-5">
            <legend className="sr-only">Cerita {index + 1}</legend>
            <div className="flex items-start gap-4">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-muted"><Image src={story.photo} alt={`Foto cerita ${index + 1}`} fill sizes="96px" unoptimized className="object-cover" /></div>
              <div className="min-w-0 flex-1">
                <label htmlFor={`story-title-${story.id}`} className="mb-2 block text-sm font-semibold">Judul foto {index + 1}</label>
                <input id={`story-title-${story.id}`} value={story.title} maxLength={80} onChange={event => update(story.id, { title: event.target.value })} placeholder="Contoh: Pengalaman KRTI" className="min-h-12 w-full min-w-0 rounded-xl border border-input px-3 py-3 text-base outline-none focus:border-primary" />
              </div>
            </div>
            <label className="block text-sm font-semibold">Kategori
              <select value={story.category} onChange={event => update(story.id, { category: event.target.value as ProfileStory["category"] })} className="mt-2 min-h-12 w-full rounded-xl border border-input bg-card px-3 py-3 text-base font-normal outline-none focus:border-primary">{storyCategories.map(category => <option key={category}>{category}</option>)}</select>
            </label>
            <label className="block text-sm font-semibold">Ceritakan sedikit <span className="font-normal text-muted-foreground">(opsional)</span>
              <textarea value={story.caption} maxLength={240} rows={3} onChange={event => update(story.id, { caption: event.target.value })} placeholder="Apa pengalaman atau kontribusimu di sini?" className="mt-2 min-h-24 w-full resize-y rounded-xl border border-input px-3 py-3 text-base font-normal outline-none focus:border-primary" />
            </label>
            <button type="button" onClick={() => onChange(stories.filter(item => item.id !== story.id))} aria-label={`Hapus foto cerita ${index + 1}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-destructive"><Trash2 size={16} aria-hidden="true" />Hapus foto</button>
          </fieldset>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useRef, useState, type FormEvent, type SetStateAction } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { Check, X } from "lucide-react";
import { ProfilePreview } from "@/components/profile-preview";
import { saveProfilePreview } from "@/lib/browser-store";
import { defaultPreviewSettings, MAX_PREVIEW_TAGS, type Profile, type ProfilePreviewSettings } from "@/lib/profile-data";
import { getPreviewTagGroups, getSelectedPreviewTags, normalizeProfilePreview } from "@/lib/profile-preview";

export function ProfilePreviewEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => normalizeProfilePreview(profile.preview, profile));
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<{ kind: "info" | "tags"; open: boolean }>({ kind: "tags", open: false });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const groups = getPreviewTagGroups(profile);
  const selectedTags = getSelectedPreviewTags(profile, draft);
  const editingTags = panel.kind === "tags";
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
    <form id="preview-settings-form" onSubmit={submit} className="mx-auto w-full max-w-[390px]">
      <ProfilePreview profile={{ ...profile, preview: draft }} activePanel={panel.open ? panel.kind : null} onEditSettings={(kind, trigger) => { triggerRef.current = trigger; setPanel({ kind, open: true }); }} />
      <div className="pt-4 pb-2">
        {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
        <div className="flex gap-3"><Link href="/profil" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-input px-5 text-sm font-semibold">Batal</Link><button type="submit" className="min-h-12 flex-1 rounded-2xl bg-accent px-4 py-3 font-semibold text-accent-foreground hover:bg-accent/85">Simpan preview</button></div>
      </div>
      <Dialog.Root open={panel.open} onOpenChange={open => setPanel(current => ({ ...current, open }))}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup finalFocus={triggerRef} className="fixed bottom-0 left-1/2 z-[80] flex max-h-[85dvh] w-full max-w-lg -translate-x-1/2 flex-col overflow-hidden rounded-t-3xl bg-card text-foreground shadow-xl outline-none transition duration-200 data-starting-style:translate-y-full data-ending-style:translate-y-full motion-reduce:transition-none sm:bottom-4 sm:rounded-3xl">
            <div className="shrink-0 border-b border-border px-5 pt-5 pb-4">
              <div className="flex items-center justify-between gap-3"><Dialog.Title className="text-xl font-bold">{editingTags ? "Tag di preview" : "Info di preview"}</Dialog.Title><Dialog.Close type="button" aria-label="Tutup pengaturan preview" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted"><X size={20} aria-hidden="true" /></Dialog.Close></div>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">{editingTags ? `Pilih hingga ${MAX_PREVIEW_TAGS} tag dari profilmu.` : "Pilih info yang ditampilkan di kartu."}</Dialog.Description>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
              {editingTags ? <>
                <div className="mb-4 flex items-center justify-between gap-3"><p aria-live="polite" className="text-sm font-semibold">{selectedTags.length}/{MAX_PREVIEW_TAGS} dipilih</p><button type="button" disabled={!selectedTags.length} onClick={() => update(current => ({ ...current, tags: [] }))} className="min-h-11 text-sm font-semibold text-primary disabled:opacity-40">Hapus semua</button></div>
                {groups.length ? <div className="space-y-5">{groups.map(group => <fieldset key={group.label}><legend className="mb-2 text-sm font-medium text-muted-foreground">{group.label}</legend><div className="flex flex-wrap gap-2">{group.tags.map(tag => {
                  const checked = selectedTags.includes(tag);
                  return <button key={tag} type="button" role="checkbox" aria-checked={checked} disabled={!checked && selectedTags.length >= MAX_PREVIEW_TAGS} onClick={() => toggleTag(tag)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium disabled:opacity-35 ${checked ? "border-accent bg-accent/20 text-foreground" : "border-input text-foreground/80 hover:border-accent"}`}>{checked && <Check size={15} aria-hidden="true" />}{tag}</button>;
                })}</div></fieldset>)}</div> : <Link href="/profil/edit" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Isi tag di Edit Profil</Link>}
                {selectedTags.length >= MAX_PREVIEW_TAGS && <p role="status" className="mt-4 text-sm text-muted-foreground">Hapus satu tag untuk menggantinya.</p>}
              </> : <div className="divide-y divide-border">{options.map(option => <label key={option.key} className={`flex min-h-16 items-center justify-between gap-4 py-3 ${option.value ? "cursor-pointer" : "opacity-45"}`}><span className="min-w-0"><span className="block text-sm font-semibold">{option.label}</span><span className="mt-1 block truncate text-sm text-muted-foreground">{option.value || "Belum diisi"}</span></span><input type="checkbox" checked={draft[option.key]} disabled={!option.value} onChange={event => { const checked = event.target.checked; update(current => ({ ...current, [option.key]: checked })); }} aria-label={`Tampilkan ${option.label}`} className="size-5 shrink-0 accent-accent" /></label>)}</div>}
            </div>
            <div className="flex shrink-0 items-center gap-4 border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => update(current => editingTags ? { ...current, tags: null } : { ...defaultPreviewSettings, tags: current.tags })} className="min-h-12 px-2 text-sm font-semibold text-primary">Atur ulang</button>
              <Dialog.Close type="button" className="min-h-12 flex-1 rounded-2xl bg-accent px-4 py-3 font-semibold text-accent-foreground">Lihat hasil</Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </form>
  );
}

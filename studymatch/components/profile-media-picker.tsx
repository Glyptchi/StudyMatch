"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { Camera, ImagePlus, Images, X } from "lucide-react";
import { appendProfileStories, saveProfileMedia } from "@/lib/browser-store";
import { MAX_PROFILE_STORIES, MAX_STORY_PHOTO_LENGTH, type ProfileStory } from "@/lib/profile-data";
import { prepareProfilePhoto } from "@/lib/profile-photo";
import { ProfileCamera } from "@/components/profile-camera";

type MediaKind = "photo" | "stories";

function PickerContent({ initialKind, storyCount, requestRef, close, active }: {
  initialKind?: MediaKind;
  storyCount: number;
  requestRef: RefObject<number>;
  close: () => void;
  active: boolean;
}) {
  const [state, setState] = useState<{ kind: MediaKind | null; camera: boolean; busy: boolean; error: string }>({ kind: initialKind ?? null, camera: false, busy: false, error: "" });
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const full = state.kind === "stories" && storyCount >= MAX_PROFILE_STORIES;

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    await uploadFiles(files);
  }

  async function uploadFiles(files: File[]) {
    if (!active || !files.length || !state.kind || full || state.busy) return;
    const ticket = ++requestRef.current;
    setState(current => ({ ...current, busy: true, error: "" }));
    try {
      if (state.kind === "photo") {
        const photo = await prepareProfilePhoto(files[0]);
        if (ticket !== requestRef.current) return;
        if (!saveProfileMedia({ photo })) throw new Error("Foto belum bisa disimpan. Periksa ruang penyimpanan browser, lalu coba lagi.");
      } else {
        const remaining = MAX_PROFILE_STORIES - storyCount;
        if (files.length > remaining) throw new Error(`Masih ada ${remaining} slot. Pilih paling banyak ${remaining} foto, ya.`);
        const added: ProfileStory[] = [];
        for (const file of files) {
          const photo = await prepareProfilePhoto(file, { maxDimension: 960, maxLength: MAX_STORY_PHOTO_LENGTH, quality: 0.74 });
          if (ticket !== requestRef.current) return;
          added.push({ id: globalThis.crypto?.randomUUID?.() ?? `story-${Date.now()}-${Math.random().toString(36).slice(2)}`, photo, title: file.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ").slice(0, 80) || "Cerita baru", category: "Pengalaman", caption: "" });
        }
        if (!appendProfileStories(added)) throw new Error("Foto belum bisa ditambahkan. Periksa jumlah slot dan ruang penyimpanan browser.");
      }
      close();
    } catch (error) {
      if (ticket === requestRef.current) setState(current => ({ ...current, error: error instanceof Error ? error.message : "Foto belum bisa diunggah. Coba lagi, ya." }));
    } finally {
      if (ticket === requestRef.current) setState(current => ({ ...current, busy: false }));
    }
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0"><Dialog.Title className="text-xl font-bold">{state.kind === "photo" ? "Foto utama Swipe" : state.kind === "stories" ? "Cerita & pengalaman" : "Tambah media"}</Dialog.Title><Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">{state.kind === "photo" ? "Satu foto utama. Foto baru akan mengganti foto yang lama." : state.kind === "stories" ? `${storyCount} dari ${MAX_PROFILE_STORIES} slot terisi. Pilih sumber fotomu.` : "Pilih jenis foto yang ingin kamu tambahkan."}</Dialog.Description></div>
        <Dialog.Close aria-label="Tutup tambah media" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted"><X size={20} aria-hidden="true" /></Dialog.Close>
      </div>
      {!state.kind ? <div className="mt-6 space-y-3">
        <button type="button" onClick={() => setState(current => ({ ...current, kind: "photo" }))} className="flex min-h-20 w-full items-center gap-4 rounded-2xl border border-border p-4 text-left hover:bg-secondary/30"><Camera size={24} className="shrink-0 text-primary" aria-hidden="true" /><span><span className="block font-semibold">Foto profil / preview</span><span className="mt-1 block text-sm text-muted-foreground">1 foto untuk kartu Swipe dan avatar</span></span></button>
        <button type="button" disabled={storyCount >= MAX_PROFILE_STORIES} onClick={() => setState(current => ({ ...current, kind: "stories" }))} className="flex min-h-20 w-full items-center gap-4 rounded-2xl border border-border p-4 text-left hover:bg-secondary/30 disabled:opacity-40"><Images size={24} className="shrink-0 text-primary" aria-hidden="true" /><span><span className="block font-semibold">Cerita / pengalaman</span><span className="mt-1 block text-sm text-muted-foreground">{storyCount} / {MAX_PROFILE_STORIES} foto cerita</span></span></button>
      </div> : <>
        <input ref={cameraRef} id="media-camera-upload" type="file" accept="image/jpeg,image/png,image/webp" capture={state.kind === "photo" ? "user" : "environment"} onChange={upload} disabled={state.busy || full} aria-label="Ambil foto dengan kamera" className="sr-only" tabIndex={-1} />
        <input ref={galleryRef} id="media-gallery-upload" type="file" accept="image/jpeg,image/png,image/webp" multiple={state.kind === "stories"} onChange={upload} disabled={state.busy || full} aria-label="Pilih foto dari galeri" className="sr-only" tabIndex={-1} />
        {state.camera ? <>
          <ProfileCamera active={active} facing={state.kind === "photo" ? "user" : "environment"} busy={state.busy} onCapture={file => uploadFiles([file])} onNativeCapture={() => cameraRef.current?.click()} />
          <button type="button" disabled={state.busy} onClick={() => setState(current => ({ ...current, camera: false, error: "" }))} className="mt-2 min-h-11 text-sm font-semibold text-primary underline underline-offset-4 disabled:opacity-40">Kembali ke Kamera / Galeri</button>
        </> : <><div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" disabled={state.busy || full} onClick={() => setState(current => ({ ...current, camera: true, error: "" }))} className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-secondary/25 px-3 py-5 text-sm font-semibold text-primary hover:bg-secondary/60 disabled:opacity-40"><Camera size={28} aria-hidden="true" />Kamera</button>
          <button type="button" disabled={state.busy || full} onClick={() => galleryRef.current?.click()} className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-secondary/25 px-3 py-5 text-sm font-semibold text-primary hover:bg-secondary/60 disabled:opacity-40"><ImagePlus size={28} aria-hidden="true" />Galeri</button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">JPG, PNG, atau WebP, maksimal 10 MB per foto. Foto langsung disimpan setelah dipilih.</p>
        {!initialKind && <button type="button" disabled={state.busy} onClick={() => setState({ kind: null, camera: false, busy: false, error: "" })} className="mt-2 min-h-11 text-sm font-semibold text-primary underline underline-offset-4">Pilih jenis media lain</button>}</>}
      </>}
      {full && <p className="mt-4 text-sm text-muted-foreground">Galeri sudah penuh. Hapus foto melalui <Link href="/profil/edit#stories" onClick={close} className="font-semibold text-primary underline">Edit Profil</Link> untuk menambah foto baru.</p>}
      {state.busy && <p role="status" className="mt-4 text-sm text-primary">Mengunggah foto…</p>}
      {state.error && <p role="alert" className="mt-4 text-sm leading-relaxed text-destructive">{state.error}</p>}
    </>
  );
}

export function ProfileMediaPicker({ open, onOpenChange, initialKind, storyCount, returnFocusRef }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialKind?: MediaKind;
  storyCount: number;
  returnFocusRef?: RefObject<HTMLElement | null>;
}) {
  const requestRef = useRef(0);
  useEffect(() => () => { requestRef.current++; }, []);
  function changeOpen(next: boolean) {
    if (!next) requestRef.current++;
    onOpenChange(next);
  }
  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup finalFocus={returnFocusRef} className="fixed top-1/2 left-1/2 z-[80] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-3xl bg-card p-6 shadow-xl outline-none transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none">
          <PickerContent initialKind={initialKind} storyCount={storyCount} requestRef={requestRef} close={() => changeOpen(false)} active={open} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AddMediaButton({ children, className, kind, storyCount, ariaLabel }: {
  children: ReactNode;
  className: string;
  kind?: MediaKind;
  storyCount: number;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return <><button ref={triggerRef} type="button" aria-label={ariaLabel} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className={className}>{children}</button><ProfileMediaPicker open={open} onOpenChange={setOpen} initialKind={kind} storyCount={storyCount} returnFocusRef={triggerRef} /></>;
}

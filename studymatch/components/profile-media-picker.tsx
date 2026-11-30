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
        if (!saveProfileMedia({ photo })) throw new Error("Couldn't save the photo. Check your browser storage, then try again.");
      } else {
        const remaining = MAX_PROFILE_STORIES - storyCount;
        if (files.length > remaining) throw new Error(`You have ${remaining} slots left. Select up to ${remaining} photos.`);
        const added: ProfileStory[] = [];
        for (const file of files) {
          const photo = await prepareProfilePhoto(file, { maxDimension: 960, maxLength: MAX_STORY_PHOTO_LENGTH, quality: 0.74 });
          if (ticket !== requestRef.current) return;
          added.push({ id: globalThis.crypto?.randomUUID?.() ?? `story-${Date.now()}-${Math.random().toString(36).slice(2)}`, photo, title: file.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ").slice(0, 80) || "New story", category: "Pengalaman", caption: "" });
        }
        if (!appendProfileStories(added)) throw new Error("Couldn't add the photos. Check the available slots and your browser storage.");
      }
      close();
    } catch (error) {
      if (ticket === requestRef.current) setState(current => ({ ...current, error: error instanceof Error ? error.message : "Couldn't upload the photo. Please try again." }));
    } finally {
      if (ticket === requestRef.current) setState(current => ({ ...current, busy: false }));
    }
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0"><Dialog.Title className="text-xl font-bold">{state.kind === "photo" ? "Main Swipe photo" : state.kind === "stories" ? "Stories & experiences" : "Add media"}</Dialog.Title><Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">{state.kind === "photo" ? "One main photo. A new photo will replace the current one." : state.kind === "stories" ? `${storyCount} of ${MAX_PROFILE_STORIES} slots used. Choose a photo source.` : "Choose the type of photo you want to add."}</Dialog.Description></div>
        <Dialog.Close aria-label="Close add media" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted"><X size={20} aria-hidden="true" /></Dialog.Close>
      </div>
      {!state.kind ? <div className="mt-6 space-y-3">
        <button type="button" onClick={() => setState(current => ({ ...current, kind: "photo" }))} className="flex min-h-20 w-full items-center gap-4 rounded-2xl border border-border p-4 text-left hover:bg-secondary/30"><Camera size={24} className="shrink-0 text-primary" aria-hidden="true" /><span><span className="block font-semibold">Profile / preview photo</span><span className="mt-1 block text-sm text-muted-foreground">1 photo for your Swipe card and avatar</span></span></button>
        <button type="button" disabled={storyCount >= MAX_PROFILE_STORIES} onClick={() => setState(current => ({ ...current, kind: "stories" }))} className="flex min-h-20 w-full items-center gap-4 rounded-2xl border border-border p-4 text-left hover:bg-secondary/30 disabled:opacity-40"><Images size={24} className="shrink-0 text-primary" aria-hidden="true" /><span><span className="block font-semibold">Stories / experiences</span><span className="mt-1 block text-sm text-muted-foreground">{storyCount} / {MAX_PROFILE_STORIES} story photos</span></span></button>
      </div> : <>
        <input ref={cameraRef} id="media-camera-upload" type="file" accept="image/jpeg,image/png,image/webp" capture={state.kind === "photo" ? "user" : "environment"} onChange={upload} disabled={state.busy || full} aria-label="Take a photo with your camera" className="sr-only" tabIndex={-1} />
        <input ref={galleryRef} id="media-gallery-upload" type="file" accept="image/jpeg,image/png,image/webp" multiple={state.kind === "stories"} onChange={upload} disabled={state.busy || full} aria-label="Choose photos from gallery" className="sr-only" tabIndex={-1} />
        {state.camera ? <>
          <ProfileCamera active={active} facing={state.kind === "photo" ? "user" : "environment"} busy={state.busy} onCapture={file => uploadFiles([file])} onNativeCapture={() => cameraRef.current?.click()} />
          <button type="button" disabled={state.busy} onClick={() => setState(current => ({ ...current, camera: false, error: "" }))} className="mt-2 min-h-11 text-sm font-semibold text-primary underline underline-offset-4 disabled:opacity-40">Back to Camera / Gallery</button>
        </> : <><div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" disabled={state.busy || full} onClick={() => setState(current => ({ ...current, camera: true, error: "" }))} className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-secondary/25 px-3 py-5 text-sm font-semibold text-primary hover:bg-secondary/60 disabled:opacity-40"><Camera size={28} aria-hidden="true" />Camera</button>
          <button type="button" disabled={state.busy || full} onClick={() => galleryRef.current?.click()} className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-secondary/25 px-3 py-5 text-sm font-semibold text-primary hover:bg-secondary/60 disabled:opacity-40"><ImagePlus size={28} aria-hidden="true" />Gallery</button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">JPG, PNG, or WebP, up to 10 MB per photo. Photos are saved as soon as you select them.</p>
        {!initialKind && <button type="button" disabled={state.busy} onClick={() => setState({ kind: null, camera: false, busy: false, error: "" })} className="mt-2 min-h-11 text-sm font-semibold text-primary underline underline-offset-4">Choose a different photo type</button>}</>}
      </>}
      {full && <p className="mt-4 text-sm text-muted-foreground">Your gallery is full. Delete a photo in <Link href="/profil/edit#stories" onClick={close} className="font-semibold text-primary underline">Edit Profile</Link> to add a new one.</p>}
      {state.busy && <p role="status" className="mt-4 text-sm text-primary">Uploading photo…</p>}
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

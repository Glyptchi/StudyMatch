"use client";

import { profileLabel } from "@/lib/profile-labels";
import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { MAX_PROFILE_STORIES, storyCategories, type ProfileStory } from "@/lib/profile-data";
import { removeProfileStory, updateProfileStory } from "@/lib/browser-store";
import { ProfileMediaPicker } from "@/components/profile-media-picker";

function StoryEditor({ story, close }: { story: ProfileStory; close: () => void }) {
  const [draft, setDraft] = useState({ title: story.title, category: story.category, caption: story.caption });
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!draft.title.trim()) { setError("Please add a story title."); return; }
    if (!updateProfileStory(story.id, draft)) { setError("Couldn't save your story. Please try again."); return; }
    close();
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-center justify-between gap-3"><Dialog.Title className="text-xl font-bold">Edit story</Dialog.Title><Dialog.Close type="button" aria-label="Close story editor" className="flex size-11 items-center justify-center rounded-full bg-muted"><X size={20} aria-hidden="true" /></Dialog.Close></div>
      <Dialog.Description className="text-sm text-muted-foreground">Add some context to your experience or achievement.</Dialog.Description>
      <div className="relative h-40 overflow-hidden rounded-2xl bg-muted"><Image src={story.photo} alt={story.title} fill sizes="400px" unoptimized className="object-contain" /></div>
      <label className="block text-sm font-semibold">Title<input id="story-title" value={draft.title} maxLength={80} onChange={event => { setDraft(current => ({ ...current, title: event.target.value })); setError(""); }} className="mt-2 min-h-12 w-full rounded-xl border border-input px-3 py-3 text-base font-normal outline-none focus:border-primary" /></label>
      <label className="block text-sm font-semibold">Category<select id="story-category" value={draft.category} onChange={event => setDraft(current => ({ ...current, category: event.target.value as ProfileStory["category"] }))} className="mt-2 min-h-12 w-full rounded-xl border border-input bg-card px-3 py-3 text-base font-normal outline-none focus:border-primary">{storyCategories.map(category => <option key={category} value={category}>{profileLabel(category)}</option>)}</select></label>
      <label className="block text-sm font-semibold">Your story<textarea id="story-caption" value={draft.caption} maxLength={240} rows={3} onChange={event => setDraft(current => ({ ...current, caption: event.target.value }))} className="mt-2 w-full resize-y rounded-xl border border-input px-3 py-3 text-base font-normal outline-none focus:border-primary" /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex items-center justify-between gap-3"><button type="button" onClick={() => { if (removeProfileStory(story.id)) close(); else setError("Couldn't delete the photo. Please try again."); }} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-destructive"><Trash2 size={17} aria-hidden="true" />Delete photo</button><button type="submit" className="min-h-12 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">Save story</button></div>
    </form>
  );
}

export function ProfileStoriesEditor({ stories }: { stories: ProfileStory[] }) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editor, setEditor] = useState<{ story: ProfileStory; open: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  function closeEditor() { setEditor(current => current ? { ...current, open: false } : null); }
  return (
    <section id="stories" className="space-y-4 py-7">
      <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Stories & achievements</h2><span className="shrink-0 text-sm text-muted-foreground">{stories.length} / {MAX_PROFILE_STORIES} photos</span></div>
      <p className="text-sm leading-relaxed text-muted-foreground">Competitions, certificates, projects, or experiences. Tap a photo to edit its title and description.</p>
      <div data-story-slots className="grid grid-cols-3 gap-2">
        {Array.from({ length: MAX_PROFILE_STORIES }, (_, index) => {
          const story = stories[index];
          return <button key={index} type="button" aria-label={story ? `Edit story photo ${index + 1}` : `Add story photo ${index + 1}`} onClick={event => { triggerRef.current = event.currentTarget; if (story) setEditor({ story, open: true }); else setUploadOpen(true); }} className={`relative aspect-[3/4] min-w-0 overflow-hidden rounded-2xl border-2 bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${story ? "border-transparent" : "border-dashed border-border hover:border-primary"}`}>
            {story && <Image src={story.photo} alt={story.title} fill sizes="(min-width: 768px) 210px, 30vw" unoptimized className="object-cover" />}
            <span className="absolute right-2 bottom-2 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">{story ? <Pencil size={15} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}</span>
          </button>;
        })}
      </div>
      <p className="text-sm text-muted-foreground">These slots are for stories and experiences. Your main Swipe photo is managed separately.</p>
      <ProfileMediaPicker open={uploadOpen} onOpenChange={setUploadOpen} initialKind="stories" storyCount={stories.length} returnFocusRef={triggerRef} />
      <Dialog.Root open={editor?.open ?? false} onOpenChange={open => setEditor(current => current ? { ...current, open } : null)} onOpenChangeComplete={open => { if (!open) setEditor(null); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup finalFocus={triggerRef} className="fixed top-1/2 left-1/2 z-[80] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-3xl bg-card p-5 shadow-xl outline-none transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none">{editor && <StoryEditor key={editor.story.id} story={editor.story} close={closeEditor} />}</Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}

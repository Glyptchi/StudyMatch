"use client";

import { useRef, useState, type TouchEvent } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ProfileStory } from "@/lib/profile-data";

export function ProfileGallery({ stories }: { stories: ProfileStory[] }) {
  const [active, setActive] = useState<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const story = active === null ? null : stories[active];
  function move(direction: number) {
    setActive(current => current === null ? null : Math.max(0, Math.min(stories.length - 1, current + direction)));
  }
  function finishTouch(event: TouchEvent<HTMLDivElement>) {
    const point = event.changedTouches[0];
    const touch = touchStartRef.current;
    if (touch && point && Math.abs(point.clientX - touch.x) > 50 && Math.abs(point.clientX - touch.x) > Math.abs(point.clientY - touch.y) * 1.3) move(point.clientX < touch.x ? 1 : -1);
    touchStartRef.current = null;
  }

  return (
    <>
      {stories.length ? <div role="region" aria-label="Galeri cerita dan pencapaian" tabIndex={0} className="flex snap-x snap-mandatory gap-0 overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        {stories.map((item, index) => (
          <button key={item.id} type="button" onClick={() => setActive(index)} aria-label={`Lihat foto: ${item.title}`} className="relative h-[160px] w-[180px] max-w-[180px] flex-none snap-start overflow-hidden bg-muted text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:h-[170px]">
            <Image src={item.photo} alt={item.title} fill sizes="180px" unoptimized draggable={false} className="object-cover" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-4 pt-12 pb-4 text-white">
              <p className="text-xs font-semibold tracking-wide text-white/80 uppercase">{item.category}</p>
              <h4 className="mt-1 text-sm leading-snug font-semibold wrap-anywhere">{item.title}</h4>
            </div>
          </button>
        ))}
      </div> : <p className="text-sm leading-relaxed text-muted-foreground">Belum ada cerita atau pencapaian yang dibagikan.</p>}
      {stories.some(item => item.sourceUrl) && <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Foto ilustrasi untuk profil demo.</p>}
      <Dialog.Root open={active !== null} onOpenChange={open => { if (!open) setActive(null); }}>
        <Dialog.Portal>
          <Dialog.Backdrop forceRender className="fixed inset-0 z-[90] bg-black/90 transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); } }} className="fixed inset-3 z-[100] mx-auto flex max-w-4xl flex-col gap-4 text-white outline-none sm:inset-6">
            <div className="flex shrink-0 items-start justify-between gap-4">
              <div className="min-w-0"><p className="text-xs font-medium text-white/70">{story?.category}</p><Dialog.Title className="mt-1 text-lg font-semibold wrap-anywhere">{story?.title}</Dialog.Title></div>
              <Dialog.Close aria-label="Tutup foto" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X size={22} aria-hidden="true" /></Dialog.Close>
            </div>
            <div onTouchStart={event => { touchStartRef.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null; }} onTouchEnd={finishTouch} onTouchCancel={() => { touchStartRef.current = null; }} className="relative min-h-0 flex-1" style={{ touchAction: "pan-y pinch-zoom" }}>
              {story && <Image src={story.photo} alt={story.title} fill sizes="(min-width: 900px) 900px, 100vw" unoptimized className="object-contain" />}
            </div>
            <Dialog.Description className="max-h-28 shrink-0 overflow-y-auto text-sm leading-relaxed text-white/90 whitespace-pre-wrap wrap-anywhere">{story?.caption || "Belum ada keterangan tambahan."}</Dialog.Description>
            {story?.sourceUrl && <a href={story.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-white/70 underline underline-offset-4">Foto ilustrasi dari Unsplash</a>}
            <div className="flex shrink-0 items-center justify-between gap-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => move(-1)} disabled={active === 0} className="min-h-11 rounded-full bg-white/15 px-4 text-sm font-semibold disabled:opacity-30">Sebelumnya</button>
              <p aria-live="polite" className="text-sm text-white/80">{active === null ? 0 : active + 1} / {stories.length}</p>
              <button type="button" onClick={() => move(1)} disabled={active === stories.length - 1} className="min-h-11 rounded-full bg-white/15 px-4 text-sm font-semibold disabled:opacity-30">Berikutnya</button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

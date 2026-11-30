"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Download, FileText, ImageIcon, X } from "lucide-react";
import { formatChatFileSize, readChatAttachmentFile, type ChatAttachment as Attachment, type PreparedChatAttachment } from "@/lib/chat-attachments";

function useAttachmentUrl(id: string, blob?: Blob) {
  const [file, setFile] = useState({ url: "", error: false });
  useEffect(() => {
    let active = true;
    let url = "";
    async function load() {
      try {
        const source = blob ?? await readChatAttachmentFile(id);
        if (!active) return;
        if (!source) { setFile({ url: "", error: true }); return; }
        url = URL.createObjectURL(source);
        setFile({ url, error: false });
      } catch { if (active) setFile({ url: "", error: true }); }
    }
    void load();
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [id, blob]);
  return file;
}

export function ChatAttachmentDraft({ file, disabled, onRemove }: { file: PreparedChatAttachment; disabled: boolean; onRemove: () => void }) {
  const { attachment } = file;
  const { url } = useAttachmentUrl(attachment.id, file.blob);
  return (
    <div className="flex w-56 shrink-0 items-center gap-2 rounded-xl border border-border bg-background p-2">
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary/50 text-primary">{attachment.kind === "image" && url ? <img src={url} alt="" className="size-full object-cover" /> : <FileText size={22} aria-hidden="true" />}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{attachment.name}</span><span className="mt-0.5 block text-xs text-muted-foreground">{formatChatFileSize(attachment.size)}</span></span>
      <button type="button" onClick={onRemove} disabled={disabled} aria-label={`Remove attachment ${attachment.name}`} className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-secondary/50 disabled:opacity-40"><X size={18} aria-hidden="true" /></button>
    </div>
  );
}

export function ChatAttachment({ attachment }: { attachment: Attachment }) {
  const { url, error } = useAttachmentUrl(attachment.id);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isPhoto = attachment.kind === "image";

  if (!url) return isPhoto ? <div role="status" className="flex aspect-[4/3] w-64 max-w-full items-center justify-center gap-2 rounded-xl bg-white/30 p-3 text-sm"><ImageIcon size={20} className="shrink-0" aria-hidden="true" /><span className="min-w-0 wrap-anywhere">{error ? `${attachment.name} isn't available in this browser.` : "Loading photo…"}</span></div> : <div role="status" aria-busy={!error} className="flex min-h-16 items-center gap-3 rounded-xl bg-white/30 p-3"><FileText size={26} className="shrink-0" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold wrap-anywhere">{attachment.name}</span><span className="mt-1 block text-xs opacity-75">{error ? "This file isn't available in this browser." : formatChatFileSize(attachment.size)}</span>{!error && <span className="sr-only">Loading attachment…</span>}</span><Download size={19} className="shrink-0 opacity-30" aria-hidden="true" /></div>;

  return isPhoto ? <>
    <button ref={triggerRef} type="button" onClick={() => setOpen(true)} aria-label={`Open photo ${attachment.name}`} aria-haspopup="dialog" aria-expanded={open} className="block w-64 max-w-full overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><img src={url} alt={attachment.name} className="aspect-[4/3] w-full object-cover" /></button>
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/75 transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup finalFocus={triggerRef} className="fixed inset-0 z-[80] flex flex-col bg-[#12312d] text-white outline-none sm:inset-6 sm:mx-auto sm:max-w-4xl sm:rounded-2xl">
          <div className="flex shrink-0 items-center gap-2 px-3 py-2"><ImageIcon size={18} className="shrink-0" aria-hidden="true" /><Dialog.Title className="min-w-0 flex-1 truncate text-sm font-semibold">{attachment.name}</Dialog.Title><a href={url} download={attachment.name} aria-label={`Download ${attachment.name}`} className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/15"><Download size={21} aria-hidden="true" /></a><Dialog.Close type="button" aria-label="Close photo" className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/15"><X size={22} aria-hidden="true" /></Dialog.Close></div>
          <div className="flex min-h-0 flex-1 items-center justify-center p-3"><img src={url} alt={attachment.name} className="max-h-full max-w-full object-contain" /></div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </> : <a href={url} download={attachment.name} aria-label={`Download ${attachment.name}`} className="flex min-h-16 items-center gap-3 rounded-xl bg-white/30 p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
    <FileText size={26} className="shrink-0" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold wrap-anywhere">{attachment.name}</span><span className="mt-1 block text-xs opacity-75">{formatChatFileSize(attachment.size)}</span></span><Download size={19} className="shrink-0" aria-hidden="true" />
  </a>;
}

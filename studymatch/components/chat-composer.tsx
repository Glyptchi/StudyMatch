"use client";

import { useEffect, useRef, useState, type ChangeEvent, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Camera, FileText, ImagePlus, LoaderCircle, Paperclip, Send, X } from "lucide-react";
import { ProfileCamera } from "@/components/profile-camera";
import { ChatAttachmentDraft } from "@/components/chat-attachment";
import { CHAT_DOCUMENT_ACCEPT, CHAT_PHOTO_ACCEPT, MAX_CHAT_ATTACHMENTS, prepareChatAttachment, type PreparedChatAttachment } from "@/lib/chat-attachments";
import { MAX_CHAT_MESSAGE_LENGTH, sendChatAttachmentMessage } from "@/lib/chat-store";

export function ChatComposer({ studentId, recipient, pending, draft, onDraftChange, attachments, onAttachmentsChange }: {
  studentId: string;
  recipient: string;
  pending: boolean;
  draft: string;
  onDraftChange: (value: string) => void;
  attachments: PreparedChatAttachment[];
  onAttachmentsChange: Dispatch<SetStateAction<PreparedChatAttachment[]>>;
}) {
  const [state, setState] = useState({ processing: false, sending: false, error: "" });
  const [picker, setPicker] = useState<{ open: boolean; camera: boolean }>({ open: false, camera: false });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const documentRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const readTicketRef = useRef(0);
  const busy = state.processing || state.sending;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; readTicketRef.current++; };
  }, []);

  async function addFiles(files: File[]) {
    if (!files.length || busyRef.current) return false;
    if (files.length + attachments.length > MAX_CHAT_ATTACHMENTS) { setState(current => ({ ...current, error: `Up to ${MAX_CHAT_ATTACHMENTS} attachments per message. Remove some attachments or select fewer files.` })); return false; }
    busyRef.current = true;
    const ticket = ++readTicketRef.current;
    setState(current => ({ ...current, processing: true, error: "" }));
    try {
      const prepared: PreparedChatAttachment[] = [];
      for (const file of files) prepared.push(await prepareChatAttachment(file));
      if (!mountedRef.current || ticket !== readTicketRef.current) return false;
      onAttachmentsChange(current => [...current, ...prepared]);
      return true;
    } catch (error) {
      if (mountedRef.current && ticket === readTicketRef.current) setState(current => ({ ...current, error: error instanceof Error ? error.message : "Couldn't read this file. Please try again." }));
      return false;
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setState(current => ({ ...current, processing: false }));
    }
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (await addFiles(files)) setPicker(current => ({ ...current, open: false }));
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || (!draft.trim() && !attachments.length)) return;
    busyRef.current = true;
    setState(current => ({ ...current, sending: true, error: "" }));
    try {
      const result = await sendChatAttachmentMessage(studentId, draft, attachments);
      if (!result.ok) { if (mountedRef.current) setState(current => ({ ...current, error: result.error })); return; }
      onDraftChange("");
      onAttachmentsChange([]);
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setState(current => ({ ...current, sending: false }));
    }
  }

  return <>
    <form onSubmit={send} aria-label="Write a chat message" className="shrink-0 border-t border-border p-3 lg:p-4">
      {state.error && <p role="alert" className="mb-2 text-sm text-destructive">{state.error}</p>}
      {attachments.length > 0 && <div aria-label="Attachments to send" className="mb-2 flex gap-2 overflow-x-auto overscroll-contain pb-1">{attachments.map(file => <ChatAttachmentDraft key={file.attachment.id} file={file} disabled={busy} onRemove={() => { onAttachmentsChange(current => current.filter(item => item.attachment.id !== file.attachment.id)); setState(current => ({ ...current, error: "" })); }} />)}</div>}
      {state.processing && <p role="status" className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />Preparing attachments…</p>}
      <div className="flex items-center gap-2">
        <button ref={triggerRef} type="button" onClick={() => setPicker({ open: true, camera: false })} disabled={busy || attachments.length >= MAX_CHAT_ATTACHMENTS} aria-label="Add attachment" aria-haspopup="dialog" aria-expanded={picker.open} className="flex size-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-secondary/50 disabled:opacity-40"><Paperclip size={23} aria-hidden="true" /></button>
        <label htmlFor="message" className="sr-only">{pending ? "Reply to the opening message" : "Write a message"}</label><input id="message" value={draft} onChange={event => { onDraftChange(event.target.value); setState(current => ({ ...current, error: "" })); }} disabled={state.sending} maxLength={MAX_CHAT_MESSAGE_LENGTH} placeholder={pending ? `Reply to ${recipient}…` : "Write a message…"} className="min-h-12 min-w-0 flex-1 rounded-2xl border border-input px-3 py-3 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/25" autoComplete="off" />
        <button type="submit" disabled={busy || (!draft.trim() && !attachments.length)} aria-label="Send message" aria-busy={state.sending} className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground hover:bg-accent/85 disabled:opacity-40">{state.sending ? <LoaderCircle size={20} className="motion-safe:animate-spin" aria-hidden="true" /> : <Send size={20} aria-hidden="true" />}</button>
      </div>
      <input ref={galleryRef} id="chat-gallery-upload" type="file" accept={CHAT_PHOTO_ACCEPT} multiple onChange={choose} className="hidden" />
      <input ref={documentRef} id="chat-document-upload" type="file" accept={CHAT_DOCUMENT_ACCEPT} multiple onChange={choose} className="hidden" />
      <input ref={cameraRef} id="chat-camera-upload" type="file" accept={CHAT_PHOTO_ACCEPT} capture="environment" onChange={choose} className="hidden" />
    </form>
    <Dialog.Root open={picker.open} onOpenChange={open => { setPicker(current => ({ ...current, open })); if (!open && picker.camera) readTicketRef.current++; }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup finalFocus={triggerRef} className="fixed bottom-0 left-1/2 z-[80] max-h-[90dvh] w-full max-w-md -translate-x-1/2 overflow-y-auto overscroll-contain rounded-t-3xl bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl outline-none transition duration-200 data-starting-style:translate-y-full data-ending-style:translate-y-full motion-reduce:transition-none sm:bottom-4 sm:rounded-3xl">
          <div className="flex items-center justify-between gap-3"><Dialog.Title className="text-xl font-bold">{picker.camera ? "Take photo" : "Add attachment"}</Dialog.Title><Dialog.Close type="button" aria-label="Close attachments" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted"><X size={20} aria-hidden="true" /></Dialog.Close></div>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">Up to {MAX_CHAT_ATTACHMENTS} file · 10 MB per file</Dialog.Description>
          {picker.camera ? <ProfileCamera active={picker.open} facing="environment" busy={busy} captureName="Camera photo.jpg" onCapture={async file => { if (await addFiles([file])) setPicker(current => ({ ...current, open: false })); }} onNativeCapture={() => cameraRef.current?.click()} /> : <div className="mt-5 grid grid-cols-3 gap-3">
            {[{ label: "Gallery", Icon: ImagePlus, action: () => { setPicker(current => ({ ...current, open: false })); galleryRef.current?.click(); } }, { label: "Camera", Icon: Camera, action: () => setPicker({ open: true, camera: true }) }, { label: "Document", Icon: FileText, action: () => { setPicker(current => ({ ...current, open: false })); documentRef.current?.click(); } }].map(({ label, Icon, action }) => <button key={label} type="button" onClick={action} className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-background text-sm font-semibold hover:border-accent hover:bg-accent/10"><span className="flex size-11 items-center justify-center rounded-full bg-accent/20 text-foreground"><Icon size={23} aria-hidden="true" /></span>{label}</button>)}
          </div>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </>;
}

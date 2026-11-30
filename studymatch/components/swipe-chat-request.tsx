"use client";

import { useRef, useState, type FormEvent, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowUp, Clock3, MessageCircle, X } from "lucide-react";
import { LoadingState } from "@/components/loading-state";
import { students } from "@/lib/dummy-data";
import { connectionCopy } from "@/lib/connection-copy";
import { MAX_CHAT_MESSAGE_LENGTH, MAX_OPENING_LENGTH, sendChatMessage, sendOpeningRequest, useConversations } from "@/lib/chat-store";

type Student = (typeof students)[number];

function MessageComposer({ student, reply = false, onSent }: { student: Student; reply?: boolean; onSent: () => void }) {
  const [draft, setDraft] = useState({ message: "", error: "" });
  const sendingRef = useRef(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current || !draft.message.trim()) return;
    sendingRef.current = true;
    const result = reply ? sendChatMessage(student.id, draft.message) : sendOpeningRequest(student.id, draft.message);
    if (!result.ok) { setDraft(current => ({ ...current, error: result.error })); sendingRef.current = false; }
    else onSent();
  }
  return (
    <form onSubmit={submit}>
      {draft.error && <p role="alert" className="mb-2 px-2 text-sm text-destructive">{draft.error}</p>}
      <div className="flex items-end gap-1 rounded-3xl border border-accent/50 bg-card p-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
        <label htmlFor="opening-message" className="sr-only">{reply ? "Reply to the opening message from" : "Opening message to"} {student.name}</label>
        <textarea id="opening-message" value={draft.message} onChange={event => {
          setDraft({ message: event.target.value, error: "" });
          event.currentTarget.style.height = "auto";
          event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 120)}px`;
        }} onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (draft.message.trim()) event.currentTarget.form?.requestSubmit(); }
        }} maxLength={reply ? MAX_CHAT_MESSAGE_LENGTH : MAX_OPENING_LENGTH} rows={1} placeholder={reply ? `Reply to ${student.name.split(" ")[0]}…` : "Write an opening message…"} className="max-h-30 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 text-base leading-6 outline-none placeholder:text-muted-foreground" />
        <button type="submit" aria-label={reply ? "Send reply" : connectionCopy.sendOpening} disabled={!draft.message.trim()} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground hover:bg-accent/85 disabled:bg-accent/25 disabled:text-muted-foreground"><ArrowUp size={22} strokeWidth={2.5} aria-hidden="true" /></button>
      </div>
    </form>
  );
}

export function SwipeChatRequest({ student, open, onOpenChange, onSent, returnFocusRef }: {
  student: Student;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const { conversations, isReady } = useConversations();
  const conversation = conversations[student.id];
  const closeRef = useRef<HTMLButtonElement>(null);
  const pending = conversation?.status === "pending";
  const outgoing = conversation?.direction === "outgoing";
  const canCompose = !conversation || (pending && !outgoing);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup initialFocus={closeRef} finalFocus={returnFocusRef} className="fixed inset-0 z-[80] flex h-dvh w-full flex-col overflow-hidden bg-background outline-none transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(90dvh,860px)] sm:w-[calc(100%-2rem)] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:shadow-xl">
          <header className="shrink-0 bg-accent px-5 pt-3 pb-4">
            <div className="mb-2 flex items-center justify-between"><Dialog.Close ref={closeRef} type="button" aria-label="Close opening message" className="-ml-2 flex size-10 items-center justify-center rounded-full text-accent-foreground hover:bg-white/25"><X size={23} aria-hidden="true" /></Dialog.Close><MessageCircle size={23} aria-hidden="true" className="text-accent-foreground/65" /></div>
            <Dialog.Title className="text-2xl font-bold tracking-tight text-accent-foreground">{!conversation ? connectionCopy.sendOpening : pending ? outgoing ? "Opening message sent" : "Reply to the opening message" : conversation.status === "active" ? connectionCopy.matchedTitle : "Conversation closed"}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm leading-relaxed text-accent-foreground/85">{!conversation ? "You match when your opening message gets a reply." : pending ? outgoing ? "Waiting for a reply to make a match." : "Reply to the opening message to make a match." : conversation.status === "active" ? connectionCopy.matchedDescription : "This conversation is closed."}</Dialog.Description>
          </header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <figure className="relative mx-auto aspect-square max-h-[52dvh] w-full shrink-0 overflow-hidden rounded-3xl bg-secondary">
              <Image src={student.photo} alt={`Profile photo of ${student.name}`} fill sizes="(min-width: 640px) 416px, 100vw" loading="eager" draggable={false} className="object-cover object-[50%_20%]" />
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 px-5 pt-8 pb-5 text-white"><p className="text-2xl font-bold tracking-tight">{student.name}</p><p className="mt-1 text-sm font-medium text-white/90">{student.major}</p></figcaption>
            </figure>
            {conversation && <blockquote aria-label={outgoing ? "Your opening message" : `Opening message from ${student.name}`} className="rounded-2xl bg-accent/15 px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere">{conversation.messages[0].text}</blockquote>}
            <div>
            {!isReady ? <LoadingState compact /> : canCompose ? <MessageComposer student={student} reply={!!conversation} onSent={onSent} /> : pending ? <div className="flex items-center gap-2"><p role="status" className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-full bg-accent/15 px-4 text-sm text-muted-foreground"><Clock3 size={18} className="shrink-0" aria-hidden="true" />{connectionCopy.waiting}</p><Link href={`/chat?with=${student.id}`} onClick={() => onOpenChange(false)} aria-label={`View messages with ${student.name}`} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"><MessageCircle size={21} aria-hidden="true" /></Link></div> : conversation?.status === "active" ? <Link href={`/chat?with=${student.id}`} onClick={() => onOpenChange(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground"><MessageCircle size={19} aria-hidden="true" />Continue chat</Link> : <p className="py-3 text-center text-sm text-muted-foreground">Conversation closed.</p>}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

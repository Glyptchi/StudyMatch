"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock3, LockKeyhole, MessageCircle } from "lucide-react";
import { LoadingState } from "@/components/loading-state";
import { ChatComposer } from "@/components/chat-composer";
import { ChatAttachment } from "@/components/chat-attachment";
import type { PreparedChatAttachment } from "@/lib/chat-attachments";
import { students } from "@/lib/dummy-data";
import { connectionCopy } from "@/lib/connection-copy";
import { getChatMessagePreview, MAX_CHAT_MESSAGE_LENGTH, simulateIncomingReply, useConversations, type Conversation } from "@/lib/chat-store";

export function ChatWorkspace({ initialId }: { initialId: string | null }) {
  const { conversations, isReady } = useConversations();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [attachmentDrafts, setAttachmentDrafts] = useState<Record<string, PreparedChatAttachment[]>>({});
  const [selection, setSelection] = useState({ id: initialId ?? "sadhu", open: !!initialId });
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef(0);
  const threadRef = useRef<HTMLDivElement>(null);
  const listButtonsRef = useRef(new Map<string, HTMLButtonElement>());
  const returnFocusRef = useRef<string | null>(null);
  const student = students.find(person => person.id === selection.id) ?? students[0];
  const conversation = conversations[student.id];
  const messages = conversation?.messages;
  const draft = drafts[student.id] ?? "";
  const pending = Object.values(conversations).filter(entry => entry.status === "pending").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const active = Object.values(conversations).filter(entry => entry.status === "active").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  function setDraft(value: string) { setDrafts(current => ({ ...current, [student.id]: value })); setError(""); }

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, selection.open]);

  useEffect(() => {
    if (selection.open) threadRef.current?.focus({ preventScroll: true });
    else if (returnFocusRef.current) {
      if (listRef.current) listRef.current.scrollTop = listScrollRef.current;
      (listButtonsRef.current.get(returnFocusRef.current) ?? listRef.current)?.focus({ preventScroll: true });
      returnFocusRef.current = null;
    }
  }, [selection.id, selection.open, isReady]);

  function renderConversation(entry: Conversation) {
    const person = students.find(person => person.id === entry.studentId)!;
    const lastMessage = entry.messages.at(-1);
    return (
      <button key={person.id} type="button" onClick={() => {
        listScrollRef.current = listRef.current?.scrollTop ?? 0;
        setError(""); setSelection({ id: person.id, open: true });
      }} aria-controls="chat-thread" aria-label={`${person.name}, ${entry.status === "active" ? connectionCopy.match : entry.direction === "outgoing" ? connectionCopy.waiting : connectionCopy.opening}`}
        ref={button => { if (button) listButtonsRef.current.set(person.id, button); else listButtonsRef.current.delete(person.id); }}
        className={`flex min-h-20 w-full items-center gap-3 border-b border-border/50 px-5 py-3 text-left transition-colors hover:bg-accent/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${selection.id === person.id ? "lg:bg-accent/15" : ""}`}>
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-accent/15"><Image src={person.photo} alt="" fill sizes="48px" className="object-cover object-[50%_20%]" /></span>
        <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="truncate text-base font-semibold">{person.name}</span>{entry.status === "pending" && <span className="ml-auto shrink-0 rounded-full bg-accent/20 px-2 py-1 text-xs font-semibold text-foreground">{entry.direction === "outgoing" ? connectionCopy.waiting : connectionCopy.opening}</span>}</span><span className="mt-1 block truncate text-sm text-muted-foreground">{lastMessage ? `${lastMessage.mine ? "Kamu: " : ""}${getChatMessagePreview(lastMessage)}` : "Mulai percakapan"}</span></span>
      </button>
    );
  }

  return (
    <>
      {!isReady ? <LoadingState label="Memuat obrolan…" /> : <section aria-label="Percakapan belajar" className="flex min-h-0 flex-1 overflow-hidden bg-card">
        <aside aria-label="Daftar percakapan" className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex lg:w-72 lg:flex-none lg:border-r lg:border-border xl:w-80 ${selection.open ? "hidden" : "flex motion-safe:animate-[page-slide-back_180ms_ease-out] lg:animate-none"}`}>
          <header className="flex min-h-16 shrink-0 items-center border-b border-border px-5 py-3 lg:min-h-18"><h1 className="text-2xl font-bold tracking-tight">Chat</h1></header>
          <div ref={listRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none">
            {pending.length > 0 && <><h2 className="flex items-center gap-2 px-5 pt-4 pb-2 text-sm font-semibold"><MessageCircle size={16} className="text-accent" aria-hidden="true" />{connectionCopy.opening} <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs">{pending.length}</span></h2>{pending.map(renderConversation)}</>}
            <h2 className="px-5 pt-4 pb-2 text-sm font-semibold">{connectionCopy.match}</h2>
            {active.length ? active.map(renderConversation) : <p className="px-5 py-4 text-sm text-muted-foreground">Belum ada match.</p>}
          </div>
        </aside>
        <div id="chat-thread" ref={threadRef} role="region" aria-label={`Percakapan dengan ${student.name}`} tabIndex={-1} className={`min-h-0 min-w-0 flex-1 flex-col outline-none lg:flex ${selection.open ? "flex motion-safe:animate-[page-slide-in_180ms_ease-out] lg:animate-none" : "hidden"}`}>
          <div className="flex min-h-16 shrink-0 items-center gap-2 border-b border-border px-3 py-2 lg:min-h-18 lg:gap-3 lg:px-5 lg:py-3">
            <button type="button" onClick={() => { returnFocusRef.current = student.id; setSelection(current => ({ ...current, open: false })); setError(""); }} aria-label="Kembali ke daftar chat" className="flex size-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-accent/10 lg:hidden"><ArrowLeft size={22} aria-hidden="true" /><span className="sr-only">Kembali</span></button>
            <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-accent/15 lg:size-11"><Image src={student.photo} alt="" fill sizes="44px" className="object-cover object-[50%_20%]" /></div>
            <div className="min-w-0 flex-1"><h1 className="truncate font-semibold lg:hidden">{student.name}</h1><h2 className="hidden truncate font-semibold lg:block">{student.name}</h2><p className="mt-0.5 text-sm text-muted-foreground">{conversation?.status === "active" ? connectionCopy.match : conversation?.status === "pending" ? conversation.direction === "outgoing" ? connectionCopy.waiting : connectionCopy.opening : conversation?.status === "declined" ? "Percakapan ditutup" : "Belum ada percakapan"}</p></div>
          </div>
          <div ref={logRef} role="log" aria-label={`Pesan dengan ${student.name}`} aria-live="polite" tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto overscroll-contain p-4 lg:p-6">
            {messages?.map(message => <div key={message.id} className={`relative max-w-[85%] shrink-0 rounded-2xl p-3 text-base leading-relaxed wrap-anywhere lg:max-w-[75%] ${message.mine ? "self-end bg-accent text-accent-foreground" : "self-start bg-background text-foreground"}`}><span className="sr-only">{message.mine ? "Kamu: " : `${student.name}: `}</span>{message.attachments && <div className="space-y-2">{message.attachments.map(attachment => <ChatAttachment key={attachment.id} attachment={attachment} />)}</div>}{message.text && <p className={`whitespace-pre-wrap ${message.attachments?.length ? "mt-2" : "px-1"}`}>{message.text}</p>}</div>)}
            {!conversation && <div className="m-auto text-center"><MessageCircle size={32} className="mx-auto mb-3 text-accent" aria-hidden="true" /><p className="text-sm text-muted-foreground">Mulai kenalan lewat Swipe.</p><Link href="/swipe" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Buka Swipe</Link></div>}
          </div>
          {(conversation?.status === "active" || (conversation?.status === "pending" && conversation.direction === "incoming")) ? <ChatComposer key={student.id} studentId={student.id} recipient={student.name.split(" ")[0]} pending={conversation.status === "pending"} draft={draft} onDraftChange={setDraft} attachments={attachmentDrafts[student.id] ?? []} onAttachmentsChange={next => setAttachmentDrafts(current => ({ ...current, [student.id]: typeof next === "function" ? next(current[student.id] ?? []) : next }))} /> : conversation ? <div className="shrink-0 border-t border-accent/20 bg-accent/10 p-4">
            {error && <p role="alert" className="mb-2 text-sm text-destructive">{error}</p>}
            <p role="status" className="flex items-center gap-2 text-sm leading-relaxed text-muted-foreground">{conversation.status === "pending" ? <Clock3 size={18} className="shrink-0" aria-hidden="true" /> : <LockKeyhole size={18} className="shrink-0" aria-hidden="true" />}{conversation.status === "pending" ? `${connectionCopy.waiting} ${student.name.split(" ")[0]}.` : "Percakapan ini sudah ditutup."}</p>
            {conversation.status === "pending" && <details className="mt-3 text-sm text-muted-foreground"><summary className="w-fit cursor-pointer py-1">Simulasi demo</summary><form onSubmit={event => {
              event.preventDefault();
              const key = `demo:${student.id}`;
              const result = simulateIncomingReply(student.id, drafts[key] ?? "Hai! Boleh, yuk belajar bareng.");
              if (!result.ok) setError(result.error); else { setError(""); setDrafts(current => ({ ...current, [key]: "" })); }
            }} className="mt-2 flex gap-2"><label htmlFor="demo-reply" className="sr-only">Balasan simulasi dari {student.name}</label><input id="demo-reply" value={drafts[`demo:${student.id}`] ?? "Hai! Boleh, yuk belajar bareng."} onChange={event => { const text = event.target.value; setDrafts(current => ({ ...current, [`demo:${student.id}`]: text })); setError(""); }} maxLength={MAX_CHAT_MESSAGE_LENGTH} className="min-h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-base" /><button type="submit" className="min-h-11 rounded-xl bg-accent px-3 text-sm font-semibold text-accent-foreground">Balas sebagai {student.name.split(" ")[0]}</button></form></details>}

          </div> : null}
        </div>
      </section>}
    </>
  );
}

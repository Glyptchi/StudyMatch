"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { students } from "@/lib/dummy-data";
import { PageHeading } from "@/components/page-heading";

type Message = { text: string; mine: boolean };

const initialConversations: Record<string, Message[]> = {
  nadia: [
    { text: "Halo! Kamu juga lagi belajar React?", mine: false },
    { text: "Iya, lagi coba pahamin hooks. Mau belajar bareng?", mine: true },
    { text: "Boleh! Besok sore kita diskusi ya 😊", mine: false },
  ],
  raka: [{ text: "Hai! Tertarik belajar Python bareng?", mine: false }],
  dinda: [{ text: "Halo! Yuk, ngobrol soal UI/UX dan desain produk.", mine: false }],
};

export function ChatDemo() {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState(students[0].id);
  const [showConversation, setShowConversation] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef(0);
  const threadRef = useRef<HTMLDivElement>(null);
  const listButtonsRef = useRef(new Map<string, HTMLButtonElement>());
  const returnFocusRef = useRef<string | null>(null);
  const [conversations, setConversations] = useState(initialConversations);
  const student = students.find(person => person.id === activeId) ?? students[0];
  const messages = conversations[activeId];
  const draft = drafts[activeId] ?? "";

  function setDraft(value: string) {
    setDrafts(current => ({ ...current, [activeId]: value }));
  }

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, showConversation]);

  useEffect(() => {
    if (showConversation) {
      threadRef.current?.focus({ preventScroll: true });
    } else if (returnFocusRef.current) {
      if (listRef.current) listRef.current.scrollTop = listScrollRef.current;
      listButtonsRef.current.get(returnFocusRef.current)?.focus({ preventScroll: true });
      returnFocusRef.current = null;
    }
  }, [activeId, showConversation]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setConversations(current => ({ ...current, [activeId]: [...current[activeId], { text: draft.trim(), mine: true }] }));
    setDraft("");
  }

  function selectConversation(id: string) {
    listScrollRef.current = listRef.current?.scrollTop ?? 0;
    setActiveId(id);
    setShowConversation(true);
  }

  function backToList() {
    returnFocusRef.current = activeId;
    setShowConversation(false);
  }

  return (
    <>
      <div className={showConversation ? "hidden shrink-0 lg:block" : "shrink-0"}>
        <PageHeading title="Obrolan belajarmu" description="Pilih teman dan mulai belajar bareng." />
      </div>
      <section aria-label="Percakapan belajar" className="flex min-h-0 flex-1 overflow-hidden rounded-3xl border border-border bg-card">
        <aside aria-label="Daftar percakapan" className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-3 lg:flex lg:w-64 lg:flex-none lg:border-r lg:border-border xl:w-72 ${showConversation ? "hidden" : "flex motion-safe:animate-[page-fade-in_180ms_ease-out]"}`}>
          <div className="shrink-0 px-3 pt-2 pb-4"><h2 className="text-lg font-semibold">Pesan</h2><p className="mt-1 text-sm text-muted-foreground">{students.length} percakapan</p></div>
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {students.map(person => {
              const lastMessage = conversations[person.id].at(-1);
              return (
                <button key={person.id} type="button" onClick={() => selectConversation(person.id)} aria-controls="chat-thread"
                  ref={button => { if (button) listButtonsRef.current.set(person.id, button); else listButtonsRef.current.delete(person.id); }}
                  className={`mb-2 flex min-h-20 w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${activeId === person.id ? "lg:bg-secondary" : ""}`}>
                  <span className={`flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${person.color}`}>{person.initials}</span>
                  <span className="min-w-0 flex-1"><span className="block text-base font-semibold">{person.name}</span><span className="mt-1 block truncate text-sm text-muted-foreground">{lastMessage ? `${lastMessage.mine ? "Kamu: " : ""}${lastMessage.text}` : "Mulai percakapan"}</span></span>
                </button>
              );
            })}
          </div>
          <p className="shrink-0 px-3 pt-3 pb-1 text-xs leading-relaxed text-muted-foreground">Percakapan contoh. Pesan hilang saat dimuat ulang.</p>
        </aside>
        <div id="chat-thread" ref={threadRef} role="region" aria-label={`Percakapan dengan ${student.name}`} tabIndex={-1} className={`min-h-0 min-w-0 flex-1 flex-col outline-none lg:flex ${showConversation ? "flex motion-safe:animate-[page-fade-in_180ms_ease-out]" : "hidden"}`}>
          <div className="flex shrink-0 items-center gap-2 border-b border-border p-3 lg:gap-3 lg:p-4">
            <button type="button" onClick={backToList} className="min-h-11 shrink-0 rounded-xl px-2 text-sm font-semibold text-primary hover:bg-background lg:hidden">Kembali</button>
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-full font-semibold lg:size-11 ${student.color}`}>{student.initials}</div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-semibold lg:hidden">{student.name}</h1>
              <h2 className="hidden truncate font-semibold lg:block">{student.name}</h2>
              <p className="text-sm text-muted-foreground">Percakapan dummy</p>
            </div>
          </div>
          <div ref={logRef} role="log" aria-label={`Pesan dengan ${student.name}`} aria-live="polite" tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto overscroll-contain p-4 lg:p-6">
            {messages.map((message, index) => <p key={index} className={`relative max-w-[85%] shrink-0 rounded-2xl px-4 py-3 text-base leading-relaxed wrap-anywhere lg:max-w-[75%] ${message.mine ? "self-end bg-primary text-primary-foreground" : "self-start bg-secondary/60 text-foreground"}`}><span className="sr-only">{message.mine ? "Kamu: " : `${student.name}: `}</span>{message.text}</p>)}
          </div>
          <form onSubmit={send} className="flex shrink-0 gap-2 border-t border-border p-3 lg:p-4">
            <label htmlFor="message" className="sr-only">Tulis pesan</label>
            <input id="message" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Tulis pesan…" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-input px-3 py-3 text-base" autoComplete="off" />
            <button type="submit" disabled={!draft.trim()} className="min-h-12 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">Kirim</button>
          </form>
          <p className="shrink-0 px-4 pb-3 text-xs leading-relaxed text-muted-foreground">Demo lokal. Pesan hilang saat dimuat ulang.</p>
        </div>
      </section>
    </>
  );
}

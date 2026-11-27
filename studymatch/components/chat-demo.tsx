"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { students } from "@/lib/dummy-data";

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
  const [draft, setDraft] = useState("");
  const [activeId, setActiveId] = useState(students[0].id);
  const logRef = useRef<HTMLDivElement>(null);
  const [conversations, setConversations] = useState(initialConversations);
  const student = students.find(person => person.id === activeId) ?? students[0];
  const messages = conversations[activeId];

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setConversations(current => ({ ...current, [activeId]: [...current[activeId], { text: draft.trim(), mine: true }] }));
    setDraft("");
  }

  function selectConversation(id: string) {
    setActiveId(id);
    setDraft("");
  }

  return (
    <section aria-label="Percakapan belajar" className="flex min-h-0 flex-1 overflow-hidden rounded-3xl border border-border bg-card">
      <aside aria-label="Daftar percakapan" className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-border p-3 lg:flex xl:w-72">
        <h2 className="px-3 pt-3 pb-5 text-lg font-semibold">Pesan</h2>
        {students.map(person => (
          <button key={person.id} type="button" aria-pressed={activeId === person.id} onClick={() => selectConversation(person.id)}
            className={`mb-2 flex items-center gap-3 rounded-2xl p-3 text-left transition-colors ${activeId === person.id ? "bg-secondary" : "hover:bg-background"}`}>
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${person.color}`}>{person.initials}</span>
            <span className="min-w-0"><span className="block text-sm font-semibold">{person.name}</span><span className="mt-1 block truncate text-sm text-muted-foreground">{conversations[person.id].at(-1)?.text}</span></span>
          </button>
        ))}
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-3 border-b border-border p-4">
          <div className={`flex size-11 shrink-0 items-center justify-center rounded-full font-semibold ${student.color}`}>{student.initials}</div>
          <div className="min-w-0 flex-1">
            <h2 className="hidden font-semibold lg:block">{student.name}</h2>
            <div className="relative w-fit max-w-full lg:hidden">
              <label htmlFor="chat-contact" className="sr-only">Pilih percakapan</label>
              <select id="chat-contact" value={activeId} onChange={event => selectConversation(event.target.value)} className="min-h-8 max-w-full appearance-none bg-transparent pr-7 font-semibold">
                {students.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute top-2 right-0 text-muted-foreground" />
            </div>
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
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

export function ChatDemo() {
  const [draft, setDraft] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState([
    { text: "Halo! Kamu juga lagi belajar React?", mine: false },
    { text: "Iya, lagi coba pahamin hooks. Mau belajar bareng?", mine: true },
    { text: "Boleh! Besok sore kita diskusi ya 😊", mine: false },
  ]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setMessages(current => [...current, { text: draft.trim(), mine: true }]);
    setDraft("");
  }

  return (
    <section aria-label="Percakapan contoh dengan Nadia" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 p-4">
        <div className="flex size-11 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">NP</div>
        <div><h2 className="font-semibold">Nadia Putri</h2><p className="text-sm text-slate-500">Percakapan dummy</p></div>
      </div>
      <div ref={logRef} role="log" aria-label="Pesan" aria-live="polite" tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto overscroll-contain p-4">
        {messages.map((message, index) => <p key={index} className={`relative max-w-[85%] shrink-0 rounded-2xl px-4 py-3 text-base leading-relaxed wrap-anywhere ${message.mine ? "self-end bg-indigo-600 text-white" : "self-start bg-slate-100 text-slate-700"}`}><span className="sr-only">{message.mine ? "Kamu: " : "Nadia: "}</span>{message.text}</p>)}
      </div>
      <form onSubmit={send} className="flex shrink-0 gap-2 border-t border-slate-100 p-3">
        <label htmlFor="message" className="sr-only">Tulis pesan</label>
        <input id="message" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Tulis pesan…" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-slate-200 px-3 py-3 text-base" autoComplete="off" />
        <button type="submit" disabled={!draft.trim()} className="min-h-12 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">Kirim</button>
      </form>
      <p className="shrink-0 px-4 pb-3 text-xs leading-relaxed text-slate-500">Demo lokal. Pesan hilang saat dimuat ulang.</p>
    </section>
  );
}

"use client";

import { useState, type FormEvent } from "react";

export function ChatDemo() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { text: "Halo! Kamu juga lagi belajar React?", mine: false },
    { text: "Iya, lagi coba pahamin hooks. Mau belajar bareng?", mine: true },
    { text: "Boleh! Besok sore kita diskusi ya 😊", mine: false },
  ]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setMessages(current => [...current, { text: draft.trim(), mine: true }]);
    setDraft("");
  }

  return (
    <section aria-label="Percakapan contoh dengan Nadia" className="mx-auto max-w-3xl overflow-hidden rounded-2xl border bg-white">
      <div className="flex items-center gap-3 border-b p-5">
        <div className="flex size-11 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">NP</div>
        <div><h2 className="font-semibold">Nadia Putri</h2><p className="text-sm text-slate-500">Percakapan dummy</p></div>
      </div>
      <div role="log" aria-label="Pesan" aria-live="polite" className="flex h-80 flex-col gap-4 overflow-y-auto p-5 sm:h-96">
        {messages.map((message, index) => <p key={index} className={`max-w-[85%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${message.mine ? "self-end bg-indigo-600 text-white" : "self-start bg-slate-100 text-slate-700"}`}><span className="sr-only">{message.mine ? "Kamu: " : "Nadia: "}</span>{message.text}</p>)}
      </div>
      <form onSubmit={send} className="flex gap-3 border-t p-4">
        <label htmlFor="message" className="sr-only">Tulis pesan</label>
        <input id="message" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Tulis pesan…" className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm" autoComplete="off" />
        <button type="submit" disabled={!draft.trim()} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">Kirim</button>
      </form>
      <p className="px-5 pb-4 text-xs text-slate-500">Simulasi lokal. Pesan hilang saat halaman dimuat ulang.</p>
    </section>
  );
}

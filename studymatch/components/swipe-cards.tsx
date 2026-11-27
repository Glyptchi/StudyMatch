"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { students } from "@/lib/dummy-data";

export function SwipeCards() {
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const student = students[index];

  function next(liked: boolean) {
    setFeedback(liked ? `Kamu menyukai ${student.name}.` : `${student.name} dilewati.`);
    setIndex((current) => (current + 1) % students.length);
  }

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col gap-3 overflow-hidden lg:max-w-5xl">
      <article className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white lg:flex-row">
        <div className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden ${student.color}`}>
          <span className="text-6xl font-bold lg:text-9xl [@media(max-height:700px)]:text-4xl">{student.initials}</span>
        </div>
        <div className="shrink-0 p-5 lg:flex lg:w-1/2 lg:shrink lg:flex-col lg:justify-center lg:overflow-y-auto lg:p-8 [@media(max-height:700px)]:p-4">
          <p className="mb-2 text-xs font-medium text-indigo-600 [@media(max-height:650px)]:hidden">Rekomendasi untukmu · Demo</p>
          <h2 className="text-2xl font-bold lg:text-4xl [@media(max-height:650px)]:text-xl">{student.name}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">{student.major} · {student.university}</p>
          <p className="mt-3 line-clamp-3 text-base leading-relaxed text-slate-600 lg:line-clamp-none [@media(max-height:700px)]:hidden">{student.bio}</p>
          <div className="mt-4 flex flex-wrap gap-2">{student.subjects.map(subject => <span key={subject} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{subject}</span>)}</div>
        </div>
      </article>
      <div className="mx-auto flex w-full shrink-0 gap-3 lg:max-w-sm">
        <button onClick={() => next(false)} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-medium hover:bg-slate-100"><X size={20} aria-hidden="true" />Lewati</button>
        <button onClick={() => next(true)} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-700"><Heart size={20} aria-hidden="true" />Suka</button>
      </div>
      <p role="status" className="min-h-8 shrink-0 text-center text-xs leading-4 text-slate-500">{feedback || "Pilih Suka atau Lewati untuk melihat teman berikutnya."}</p>
      <p className="shrink-0 text-center text-xs text-slate-500 [@media(max-height:700px)]:hidden">Cari kelompok belajar? <Link href="/explore" className="font-medium text-indigo-600 underline">Buka Explore</Link></p>
    </div>
  );
}

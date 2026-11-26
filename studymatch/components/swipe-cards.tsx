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
    setFeedback(liked ? `Kamu menyukai ${student.name}. Ini simulasi, belum disimpan.` : `${student.name} dilewati.`);
    setIndex((current) => (current + 1) % students.length);
  }

  return (
    <div className="mx-auto max-w-md">
      <article className="overflow-hidden rounded-3xl border bg-white shadow-sm">
        <div className={`flex h-56 items-center justify-center ${student.color}`}>
          <span className="text-7xl font-bold">{student.initials}</span>
        </div>
        <div className="p-6">
          <p className="mb-3 text-sm font-medium text-indigo-600">Rekomendasi untukmu</p>
          <h2 className="text-2xl font-bold">{student.name}</h2>
          <p className="mt-1 text-sm text-slate-500">{student.major} · {student.university}</p>
          <p className="my-5 leading-relaxed text-slate-600">{student.bio}</p>
          <div className="flex flex-wrap gap-2">{student.subjects.map(subject => <span key={subject} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{subject}</span>)}</div>
        </div>
      </article>
      <div className="mt-5 flex justify-center gap-4">
        <button onClick={() => next(false)} className="flex items-center gap-2 rounded-full border bg-white px-6 py-3 font-medium hover:bg-slate-100"><X size={20} />Lewati</button>
        <button onClick={() => next(true)} className="flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"><Heart size={20} />Suka</button>
      </div>
      <p role="status" className="mt-4 min-h-10 text-center text-sm text-slate-500">{feedback || "Data profil dummy untuk preview."}</p>
      <p className="text-center text-sm text-slate-500">Cari kelompok belajar? <Link href="/explore" className="font-medium text-indigo-600 underline">Buka Explore</Link></p>
    </div>
  );
}

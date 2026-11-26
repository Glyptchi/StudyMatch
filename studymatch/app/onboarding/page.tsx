"use client";

import { type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";

const interests = ["Teknologi", "Desain", "Bisnis", "Bahasa", "Musik", "Olahraga"];
const subjects = ["React", "Python", "UI/UX", "Matematika", "Bahasa Inggris", "Public Speaking"];

function Choices({ title, name, options }: { title: string; name: string; options: string[] }) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold text-slate-900">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <label key={option} className="cursor-pointer">
            <input type="checkbox" name={name} value={option} className="peer sr-only" />
            <span className="inline-flex rounded-full border bg-white px-4 py-2 text-sm text-slate-600 transition-colors peer-checked:border-indigo-600 peer-checked:bg-indigo-100 peer-checked:text-indigo-800 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-600 hover:border-indigo-400">
              {option}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function OnboardingPage() {
  const router = useRouter();

  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/swipe");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeading title="Kenalan dulu, yuk!" description="Ceritakan sedikit tentang dirimu supaya lebih mudah menemukan teman belajar yang cocok." />
      <form onSubmit={finish} className="space-y-8 rounded-2xl border bg-white p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium">Nama panggilan <span className="text-slate-500">(wajib)</span></label>
            <input id="name" name="name" required maxLength={60} pattern=".*\S.*" autoComplete="given-name" placeholder="Contoh: Alex" className="w-full rounded-xl border px-4 py-3 text-sm" />
          </div>
          <div>
            <label htmlFor="university" className="mb-2 block text-sm font-medium">Kampus / sekolah</label>
            <input id="university" name="university" maxLength={120} autoComplete="organization" placeholder="Contoh: Universitas Indonesia" className="w-full rounded-xl border px-4 py-3 text-sm" />
          </div>
        </div>
        <p className="text-sm text-slate-500">Boleh pilih lebih dari satu untuk setiap kategori. Semua pilihan di bawah opsional.</p>
        <Choices title="Minat & hobi" name="interests" options={interests} />
        <Choices title="Ilmu yang kamu kuasai" name="skills" options={subjects} />
        <Choices title="Yang ingin kamu pelajari" name="learningGoals" options={subjects} />
        <div>
          <p className="mb-4 text-sm text-slate-500">Ini form dummy. Data belum disimpan; tombol selesai akan membawamu ke Swipe.</p>
          <button type="submit" className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Selesai & cari teman</button>
        </div>
      </form>
    </div>
  );
}

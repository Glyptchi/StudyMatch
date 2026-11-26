"use client";

import { type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";

export default function LoginPage() {
  const router = useRouter();

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/onboarding");
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeading
        title="Selamat datang kembali!"
        description="Masuk dan temukan teman untuk belajar bareng."
      />
      <form onSubmit={login} className="space-y-5 rounded-2xl border bg-white p-6 sm:p-8">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="nama@example.com"
            className="w-full rounded-xl border px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Isi password dummy"
            className="w-full rounded-xl border px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          />
        </div>
        <p id="demo-note" className="text-sm leading-relaxed text-slate-500">
          Mode demo: gunakan email berformat valid dan password dummy apa saja. Data tidak dikirim atau disimpan.
        </p>
        <button
          type="submit"
          aria-describedby="demo-note"
          className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Masuk
        </button>
        <p className="text-center text-sm text-slate-500">Belum punya akun? <Link href="/register" className="font-medium text-indigo-600 underline">Daftar</Link></p>
      </form>
    </div>
  );
}

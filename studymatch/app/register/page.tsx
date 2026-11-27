"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/page-heading";

const inputClass = "min-h-12 w-full rounded-2xl border border-input px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    if (!String(data.get("name") ?? "").trim()) {
      setError("Nama tidak boleh hanya berisi spasi.");
      return;
    }

    if (data.get("password") !== data.get("confirmPassword")) {
      setError("Konfirmasi password belum sama. Coba cek lagi, ya.");
      return;
    }

    router.push("/onboarding");
  }

  return (
    <div className="px-1 py-3">
      <PageHeading title="Mulai perjalanan belajarmu" description="Daftar dan temukan teman belajar yang cocok denganmu." />
      <form onSubmit={register} onChange={() => setError("")} className="space-y-5">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium">Nama</label>
          <input id="name" name="name" autoComplete="name" required maxLength={60} placeholder="Nama kamu" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required placeholder="nama@example.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-describedby="password-hint" placeholder="Minimal 8 karakter" className={inputClass} />
          <p id="password-hint" className="mt-2 text-sm text-muted-foreground">Gunakan password dummy, minimal 8 karakter.</p>
        </div>
        <div>
          <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium">Konfirmasi password</label>
          <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} placeholder="Ulangi password" aria-invalid={error ? true : undefined} aria-describedby={error ? "register-error" : undefined} className={inputClass} />
        </div>
        {error && <p id="register-error" role="alert" className="text-sm text-red-600">{error}</p>}
        <p id="demo-note" className="text-sm leading-relaxed text-muted-foreground">Mode demo: akun belum dibuat dan data tidak dikirim atau disimpan.</p>
        <button type="submit" aria-describedby="demo-note" className="min-h-12 w-full rounded-2xl bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Daftar</button>
        <p className="text-center text-sm text-muted-foreground">Sudah punya akun? <Link href="/login" className="font-medium text-primary underline">Masuk</Link></p>
      </form>
    </div>
  );
}

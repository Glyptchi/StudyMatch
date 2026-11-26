import { PageHeading } from "@/components/page-heading";

export default function ProfilPage() {
  return (
    <>
      <PageHeading title="Profil kamu" description="Kenalkan dirimu dan ceritakan apa yang ingin kamu pelajari." />
      <article className="mx-auto max-w-2xl overflow-hidden rounded-2xl border bg-white">
        <div className="h-24 bg-indigo-600" />
        <div className="px-6 pb-8 sm:px-8">
          <div className="-mt-10 mb-5 flex size-20 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-2xl font-bold text-indigo-700">AS</div>
          <h2 className="text-2xl font-bold">Alex Saputra</h2>
          <p className="mt-1 text-slate-500">Mahasiswa Informatika · Semester 4</p>
          <p className="mt-6 leading-relaxed text-slate-600">Suka belajar hal baru, terutama web development. Lagi cari teman buat diskusi, ngerjain project, dan saling bantu memahami materi kuliah.</p>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            <div><dt className="text-sm text-slate-500">Universitas</dt><dd className="mt-1 font-medium">Universitas Indonesia</dd></div>
            <div><dt className="text-sm text-slate-500">Lokasi</dt><dd className="mt-1 font-medium">Depok, Indonesia</dd></div>
            <div><dt className="text-sm text-slate-500">Waktu belajar</dt><dd className="mt-1 font-medium">Sore & akhir pekan</dd></div>
            <div><dt className="text-sm text-slate-500">Preferensi</dt><dd className="mt-1 font-medium">Online & offline</dd></div>
          </dl>
          <h3 className="mb-3 mt-8 font-semibold">Minat belajar</h3>
          <div className="flex flex-wrap gap-2">{["React", "TypeScript", "UI/UX", "Bahasa Inggris"].map(subject => <span key={subject} className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">{subject}</span>)}</div>
          <p className="mt-8 text-sm text-slate-500">Ini profil dummy untuk preview halaman.</p>
        </div>
      </article>
    </>
  );
}

import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { studyGroups } from "@/lib/dummy-data";

export default function ExplorePage() {
  return (
    <>
      <PageHeading title="Belajar hal baru, bareng-bareng" description="Jelajahi kelompok belajar dan temukan topik yang bikin kamu penasaran." />
      <p className="mb-5 text-sm text-slate-500">Kelompok rekomendasi · Data dummy</p>
      <div className="grid gap-5 md:grid-cols-3">
        {studyGroups.map(group => (
          <article key={group.title} className="rounded-2xl border bg-white p-6">
            <div className={`mb-6 flex size-16 items-center justify-center rounded-2xl text-2xl font-bold ${group.color}`}>{group.initials}</div>
            <h2 className="text-xl font-semibold">{group.title}</h2>
            <p className="mt-2 text-slate-500">{group.subject}</p>
            <div className="my-6 space-y-2 text-sm text-slate-500"><p>{group.members} teman belajar</p><p>{group.schedule}</p></div>
            <Link href="/chat" className="inline-flex rounded-xl bg-indigo-50 px-4 py-2 font-medium text-indigo-700 hover:bg-indigo-100">Lihat contoh chat</Link>
          </article>
        ))}
      </div>
    </>
  );
}

import Link from "next/link";
import { Heart } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { students } from "@/lib/dummy-data";

export default function LikePage() {
  return (
    <>
      <PageHeading title="Saling suka, saatnya kenalan" description="Teman yang ingin belajar bareng kamu. Mulai percakapan pertamamu!" />
      <p className="mb-5 text-sm text-slate-500">{students.length} match contoh · Data dummy, terpisah dari simulasi Swipe</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {students.map(student => (
          <article key={student.id} className="rounded-2xl border bg-white p-6">
            <div className="mb-5 flex items-start justify-between"><div className={`flex size-16 items-center justify-center rounded-2xl text-xl font-bold ${student.color}`}>{student.initials}</div><Heart className="text-rose-400" size={20} aria-hidden="true" /></div>
            <h2 className="text-xl font-semibold">{student.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{student.major}</p>
            <p className="mb-5 mt-3 text-sm text-slate-500">{student.subjects.join(" · ")}</p>
            <Link href="/chat" className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">Mulai chat</Link>
          </article>
        ))}
      </div>
    </>
  );
}

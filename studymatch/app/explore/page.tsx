import Link from "next/link";
import { Clock3, UsersRound } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { studyGroups } from "@/lib/dummy-data";

export default function ExplorePage() {
  return (
    <>
      <PageHeading title="Belajar bareng, yuk!" description="Temukan kelompok dan topik yang bikin kamu penasaran." />
      <p className="mb-4 text-sm text-muted-foreground">Kelompok rekomendasi · Demo</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {studyGroups.map(group => (
          <article key={group.title} className="rounded-3xl border border-border bg-card p-5">
            <div className={`mb-4 flex size-12 items-center justify-center rounded-2xl text-xl font-bold ${group.color}`}>{group.initials}</div>
            <h2 className="text-lg font-semibold">{group.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{group.subject}</p>
            <div className="my-5 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><UsersRound size={16} aria-hidden="true" />{group.members} teman belajar</p>
              <p className="flex items-center gap-2"><Clock3 size={16} aria-hidden="true" />{group.schedule}</p>
            </div>
            <Link href="/chat" className="flex min-h-12 items-center justify-center rounded-2xl bg-secondary/40 px-4 py-3 text-sm font-semibold text-primary hover:bg-secondary hover:text-secondary-foreground">Lihat contoh chat</Link>
          </article>
        ))}
      </div>
    </>
  );
}

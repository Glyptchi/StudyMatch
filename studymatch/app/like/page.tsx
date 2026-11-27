import Link from "next/link";
import { Heart } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { students } from "@/lib/dummy-data";

export default function LikePage() {
  return (
    <>
      <PageHeading title="Saatnya kenalan" description="Sudah saling suka? Mulai obrolan dengan teman belajarmu." />
      <p className="mb-4 text-sm text-muted-foreground">{students.length} match contoh · Demo</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {students.map(student => (
          <article key={student.id} className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${student.color}`}>{student.initials}</div>
              <div className="min-w-0 flex-1"><h2 className="text-base font-semibold">{student.name}</h2><p className="mt-1 text-sm text-muted-foreground">{student.major}</p></div>
              <Heart className="shrink-0 text-accent" size={18} aria-hidden="true" />
            </div>
            <p className="my-4 text-sm text-muted-foreground">{student.subjects.join(" · ")}</p>
            <Link href="/chat" className="flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Mulai chat</Link>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Match contoh ini terpisah dari simulasi Swipe.</p>
    </>
  );
}

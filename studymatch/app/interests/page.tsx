import { profileLabel } from "@/lib/profile-labels";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { incomingInterests } from "@/lib/dummy-data";
import { connectionCopy } from "@/lib/connection-copy";

export default function InterestsPage() {
  return (
    <>
      <PageHeading title={connectionCopy.interestsTitle} description="These people have shown interest in your profile." />
      <p className="mb-4 text-sm text-muted-foreground">{incomingInterests.length} people are interested in learning with you · Demo</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {incomingInterests.map(student => (
          <article key={student.id} className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${student.color}`}>{student.initials}</div>
              <div className="min-w-0 flex-1"><h2 className="text-base font-semibold">{student.name}</h2><p className="mt-1 text-sm text-muted-foreground">{student.major}</p></div>
              <BookOpen className="shrink-0 text-accent" size={20} aria-hidden="true" />
            </div>
            <p className="my-4 text-sm text-muted-foreground">{student.subjects.map(profileLabel).join(" · ")}</p>
            <Link href={`/chat?with=${student.id}`} className="flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Open chat</Link>
          </article>
        ))}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Send an opening message from Swipe. You match when they reply.</p>
    </>
  );
}

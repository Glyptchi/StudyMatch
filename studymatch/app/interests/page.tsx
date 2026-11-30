import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Heart } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { incomingInterests } from "@/lib/dummy-data";
import { connectionCopy } from "@/lib/connection-copy";
import { profileLabel } from "@/lib/profile-labels";

export default function InterestsPage() {
  return (
    <>
      <PageHeading title={connectionCopy.matchesTitle} description="People who have swiped right on your profile." />
      <p className="mb-4 text-sm text-muted-foreground">{incomingInterests.length} people like your profile · Demo</p>

      {incomingInterests.length ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:gap-4 xl:grid-cols-4">
          {incomingInterests.map(student => (
            <Link
              key={student.id}
              href={`/chat?with=${student.id}`}
              aria-label={`Open chat with ${student.name}`}
              className="group relative isolate flex aspect-[3/4] min-w-0 flex-col justify-end overflow-hidden rounded-xl bg-[#12312d] p-3.5 text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary sm:p-5"
            >
              <Image
                src={student.photo}
                alt=""
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="-z-20 object-cover object-[50%_20%] transition-transform duration-300 motion-safe:group-hover:scale-105"
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/15 via-black/0 via-40% to-black/90" />
              <div className="relative">
                <h2 className="text-lg leading-tight font-bold sm:text-xl">{student.name}</h2>
                <span className="mt-3 flex min-h-10 items-center justify-between rounded-xl bg-white/95 px-3 text-sm font-semibold text-[#12312d] transition-colors group-hover:bg-white">
                  Match <BookOpen size={16} strokeWidth={1.75} className="ml-1 text-[#12312d]" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">No one has swiped right on you yet. Check back soon.</p>
      )}
    </>
  );
}

import { profileLabel } from "@/lib/profile-labels";
import Image from "next/image";
import type { ReactNode } from "react";
import { GraduationCap, UserRound } from "lucide-react";

type SwipeProfile = {
  name: string;
  photo: string;
  major: string;
  university: string;
  subjects: string[];
  summary?: string;
};

export function SwipeProfileContent({ student, tagAction }: { student: SwipeProfile; tagAction?: ReactNode }) {
  return (
    <>
      {student.photo ? <Image src={student.photo} alt={`Profile photo of ${student.name}`} fill sizes="(min-width: 480px) 480px, 100vw" loading="eager" unoptimized={student.photo.startsWith("data:")} draggable={false} className="pointer-events-none object-cover object-[50%_20%]" /> : <div className="absolute inset-0 flex items-start justify-center bg-secondary pt-20 text-primary"><UserRound size={100} strokeWidth={1} aria-hidden="true" /></div>}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to top, rgba(18, 49, 45, 0.55), rgba(18, 49, 45, 0.7) 35%, transparent 75%)" }} />
      <div className={`absolute inset-x-0 bottom-32 px-6 text-white [@media(max-height:650px)]:px-5 ${tagAction ? "" : "[@media(max-height:650px)]:bottom-28"}`}>
        <h2 className="line-clamp-2 text-[2rem] leading-tight font-bold tracking-tight wrap-anywhere [@media(max-height:650px)]:text-3xl">{student.name}</h2>
        {student.major && <p className="mt-3 flex items-start gap-2 text-lg leading-snug font-semibold [@media(max-height:650px)]:mt-2"><GraduationCap size={21} aria-hidden="true" className="mt-0.5 shrink-0" /><span className="line-clamp-2 min-w-0">{student.major}</span></p>}
        {student.university && <p className="mt-1 line-clamp-2 text-base leading-relaxed font-medium text-white/95">{student.university}</p>}
        {student.summary && <p className="mt-3 line-clamp-2 text-sm leading-relaxed whitespace-pre-wrap text-white/95">{student.summary}</p>}
        {(student.subjects.length > 0 || tagAction) && <div className="mt-4 flex flex-wrap items-center gap-2 [@media(max-height:650px)]:mt-3">
          {student.subjects.map(subject => <span key={subject} className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">{profileLabel(subject)}</span>)}
          {tagAction}
        </div>}
      </div>
    </>
  );
}

import Link from "next/link";
import { BookOpen, BriefcaseBusiness, CodeXml, Cpu, Dumbbell, GraduationCap, Handshake, Headphones, Landmark, Microscope, Palette, PencilLine, Sparkles, Sprout, UsersRound, type LucideIcon } from "lucide-react";
import { exploreCategories, type ExploreCategorySlug } from "@/lib/explore-categories";

const categoryArtwork: Record<ExploreCategorySlug, { icon: LucideIcon; accent: LucideIcon; warm?: boolean; tilt: string }> = {
  "partner-belajar": { icon: Handshake, accent: BookOpen, warm: true, tilt: "-rotate-12" },
  akademik: { icon: GraduationCap, accent: Sparkles, tilt: "rotate-12" },
  riset: { icon: Microscope, accent: Sparkles, tilt: "-rotate-12" },
  teknologi: { icon: Cpu, accent: CodeXml, warm: true, tilt: "rotate-12" },
  desain: { icon: Palette, accent: PencilLine, warm: true, tilt: "-rotate-12" },
  musik: { icon: Headphones, accent: Sparkles, tilt: "rotate-12" },
  social: { icon: UsersRound, accent: Sparkles, tilt: "-rotate-12" },
  programming: { icon: CodeXml, accent: Cpu, warm: true, tilt: "rotate-12" },
  menulis: { icon: PencilLine, accent: BookOpen, warm: true, tilt: "-rotate-12" },
  bisnis: { icon: BriefcaseBusiness, accent: Sparkles, tilt: "rotate-12" },
  olahraga: { icon: Dumbbell, accent: Sparkles, tilt: "-rotate-12" },
  sejarah: { icon: Landmark, accent: BookOpen, warm: true, tilt: "rotate-12" },
  "self-improvement": { icon: Sprout, accent: Sparkles, tilt: "-rotate-12" },
};

export default function ExplorePage() {
  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Explore</h1>
        <p className="mt-1 text-sm text-muted-foreground">Temukan teman dengan minat yang sama.</p>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:gap-4 xl:grid-cols-4">
        {exploreCategories.map(category => {
          const { icon: Icon, accent: Accent, warm, tilt } = categoryArtwork[category.slug];
          return (
            <Link key={category.slug} href={`/swipe?category=${category.slug}`} className="group relative isolate flex aspect-[3/4] min-w-0 flex-col justify-end overflow-hidden rounded-xl bg-[#12312d] p-3.5 text-white outline-offset-4 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary sm:p-5">
              <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${warm ? "bg-[radial-gradient(ellipse_at_50%_15%,#0f766e_0%,#12312d_72%)]" : "bg-[radial-gradient(ellipse_at_50%_10%,#2c8d80_0%,#12312d_75%)]"}`} />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex h-[80%] items-center justify-center">
                <div className={`relative flex size-[68%] items-center justify-center transition-transform duration-300 motion-safe:group-hover:scale-110 ${tilt}`}>
                  <div className={`absolute inset-[8%] rounded-full blur-2xl ${warm ? "bg-accent/15" : "bg-secondary/15"}`} />
                  <Icon strokeWidth={1.6} className={`relative size-full drop-shadow-[0_12px_0_rgba(0,0,0,0.15)] ${warm ? "fill-accent/15 text-accent" : "fill-secondary/15 text-secondary"}`} />
                  <span className={`absolute -right-1 -bottom-1 flex size-[31%] items-center justify-center rounded-2xl border shadow-lg ${warm ? "rotate-12 border-secondary/30 bg-secondary text-primary" : "-rotate-12 border-accent/40 bg-accent text-[#12312d]"}`}><Accent className="size-[55%]" strokeWidth={2} /></span>
                </div>
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-linear-to-t from-[#12312d] to-transparent" />
              <h2 className="relative text-base leading-tight font-bold sm:text-lg">{category.title}</h2>
            </Link>
          );
        })}
      </div>
    </>
  );
}

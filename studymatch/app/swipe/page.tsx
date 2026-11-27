import { SwipeCards } from "@/components/swipe-cards";

export default function SwipePage() {
  return (
    <>
      <div className="mb-4 shrink-0">
        <h1 className="text-xl font-bold tracking-tight lg:text-3xl">Temukan teman belajarmu</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground [@media(max-height:700px)]:hidden">Minat yang sama, teman belajar yang baru.</p>
      </div>
      <SwipeCards />
    </>
  );
}

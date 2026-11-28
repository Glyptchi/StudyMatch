import { Suspense } from "react";
import { SwipeExplore } from "@/components/swipe-explore";

export default function SwipePage() {
  return (
    <>
      <h1 className="sr-only">Temukan teman belajarmu</h1>
      <Suspense fallback={<div role="status" className="flex flex-1 items-center justify-center text-sm text-muted-foreground">Memuat profil…</div>}><SwipeExplore /></Suspense>
    </>
  );
}

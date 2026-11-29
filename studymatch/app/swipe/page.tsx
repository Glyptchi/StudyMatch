import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { SwipeExplore } from "@/components/swipe-explore";

export default function SwipePage() {
  return (
    <>
      <h1 className="sr-only">Temukan teman belajarmu</h1>
      <Suspense fallback={<LoadingState label="Memuat profil…" />}><SwipeExplore /></Suspense>
    </>
  );
}

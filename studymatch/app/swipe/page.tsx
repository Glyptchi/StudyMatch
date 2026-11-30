import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { SwipeExplore } from "@/components/swipe-explore";

export default function SwipePage() {
  return (
    <>
      <h1 className="sr-only">Find your study partner</h1>
      <Suspense fallback={<LoadingState label="Loading profile…" />}><SwipeExplore /></Suspense>
    </>
  );
}

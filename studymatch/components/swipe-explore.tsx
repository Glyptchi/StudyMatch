"use client";

import { useSearchParams } from "next/navigation";
import { SwipeCards } from "@/components/swipe-cards";
import { getExploreCategory, prioritizeProfiles } from "@/lib/explore-categories";
import { students } from "@/lib/dummy-data";

export function SwipeExplore() {
  const params = useSearchParams();
  const category = getExploreCategory(params.get("category"));

  return <SwipeCards key={category?.slug ?? "all"} profiles={prioritizeProfiles(students, category)} category={category} />;
}

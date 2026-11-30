export const exploreCategories = [
  { slug: "partner-belajar", title: "Study partners", tags: ["Partner belajar"] },
  { slug: "akademik", title: "Academic", tags: ["Belajar akademik", "Persiapan ujian", "Matematika", "Algoritma"] },
  { slug: "riset", title: "Research", tags: ["Skripsi & riset", "Riset", "Penelitian"] },
  { slug: "teknologi", title: "Technology", tags: ["Teknologi", "Robotika", "Data Science", "SQL"] },
  { slug: "desain", title: "Design", tags: ["Desain", "Desain Grafis", "Figma"] },
  { slug: "musik", title: "Music", tags: ["Musik"] },
  { slug: "social", title: "Social", tags: ["Social", "Networking", "Berbagi ilmu", "Public Speaking"] },
  { slug: "programming", title: "Programming", tags: ["Programming", "SQL", "Algoritma"] },
  { slug: "menulis", title: "Writing", tags: ["Menulis"] },
  { slug: "bisnis", title: "Business", tags: ["Bisnis", "Kewirausahaan"] },
  { slug: "olahraga", title: "Sports", tags: ["Olahraga"] },
  { slug: "sejarah", title: "History", tags: ["Sejarah"] },
  { slug: "self-improvement", title: "Self-improvement", tags: ["Self improvement"] },
] as const;

export type ExploreCategory = (typeof exploreCategories)[number];
export type ExploreCategorySlug = ExploreCategory["slug"];

export function getExploreCategory(slug: string | null) {
  return exploreCategories.find(category => category.slug === slug);
}

type TaggedProfile = {
  purposes: readonly string[];
  hobbies: readonly string[];
  skills: readonly string[];
  goals: readonly string[];
  subjects: readonly string[];
};

const normalizeTag = (tag: string) => tag.trim().toLowerCase();

export function prioritizeProfiles<T extends TaggedProfile>(profiles: readonly T[], category?: ExploreCategory): T[] {
  if (!category) return [...profiles];
  const categoryTags = new Set<string>(category.tags.map(normalizeTag));

  // Use all profile tags, including tags hidden from the compact Swipe preview.
  return profiles.map((profile, index) => {
    const tags = new Set([...profile.purposes, ...profile.hobbies, ...profile.skills, ...profile.goals, ...profile.subjects].map(normalizeTag));
    const score = [...tags].filter(tag => categoryTags.has(tag)).length;
    return { profile, index, score };
  }).sort((a, b) => b.score - a.score || a.index - b.index).map(item => item.profile);
}

import { profileLabel } from "@/lib/profile-labels";
import { defaultPreviewSettings, MAX_PREVIEW_TAGS, type Profile, type ProfilePreviewSettings } from "@/lib/profile-data";

type PreviewSource = Pick<Profile, "purposes" | "hobbies" | "skills" | "goals">;

export function getPreviewTagGroups(profile: PreviewSource) {
  const seen = new Set<string>();
  return [
    { label: "Goals", tags: profile.purposes },
    { label: "Hobbies & interests", tags: profile.hobbies },
    { label: "I can help with", tags: profile.skills },
    { label: "I want to learn", tags: profile.goals },
  ].map(group => ({ ...group, tags: group.tags.filter(tag => { if (seen.has(tag)) return false; seen.add(tag); return true; }) })).filter(group => group.tags.length > 0);
}

export function normalizeProfilePreview(value: unknown, profile: PreviewSource): ProfilePreviewSettings {
  const data = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const available = new Map(getPreviewTagGroups(profile).flatMap(group => group.tags)
    .flatMap(tag => [[tag, tag], [profileLabel(tag), tag]]).map(([label, tag]) => [label, tag]));
  return {
    showEducation: typeof data.showEducation === "boolean" ? data.showEducation : defaultPreviewSettings.showEducation,
    showSchool: typeof data.showSchool === "boolean" ? data.showSchool : defaultPreviewSettings.showSchool,
    showBio: typeof data.showBio === "boolean" ? data.showBio : defaultPreviewSettings.showBio,
    tags: Array.isArray(data.tags) ? [...new Set(data.tags.flatMap(tag => {
      const value = typeof tag === "string" ? available.get(tag) : undefined;
      return value ? [value] : [];
    }))].slice(0, MAX_PREVIEW_TAGS) : null,
  };
}

export function getSelectedPreviewTags(profile: PreviewSource, settings: ProfilePreviewSettings) {
  return normalizeProfilePreview(settings, profile).tags ?? getPreviewTagGroups(profile).flatMap(group => group.tags).slice(0, MAX_PREVIEW_TAGS);
}

export function toSwipePreview(profile: Profile) {
  const settings = normalizeProfilePreview(profile.preview, profile);
  return {
    name: profile.name || "Your name", photo: profile.photo,
    major: settings.showEducation ? profile.major || profileLabel(profile.education) : "",
    university: settings.showSchool ? profile.school : "",
    summary: settings.showBio ? profile.bio : "",
    subjects: getSelectedPreviewTags(profile, settings),
  };
}

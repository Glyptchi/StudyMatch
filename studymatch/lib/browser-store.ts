"use client";

import { useEffect, useState } from "react";
import { readBrowserValue as read, writeBrowserValue as write, useBrowserValue } from "@/lib/browser-storage";
import { students } from "@/lib/dummy-data";
import { educationLevels, emptyProfile, hobbyOptions, MAX_PROFILE_STORIES, MAX_STORY_PHOTO_LENGTH, purposeOptions, storyCategories, type Profile, type ProfilePreviewSettings, type ProfileStory } from "@/lib/profile-data";
import { normalizeProfilePhoto } from "@/lib/profile-photo";
import { normalizeProfilePreview } from "@/lib/profile-preview";
import { normalizeCustomProfileTags, normalizeSubjectChoices } from "@/lib/custom-profile-tags";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const PROFILE_KEY = "studymatch.profile.v1";
const PROFILE_NAME_KEY = "studymatch.profile-name.v1";
export const LIKES_KEY = "studymatch.likes.v1";
const BLOCKED_STUDENTS_KEY = "studymatch.blocked-students.v1";
const studentIds = new Set(students.map(student => student.id));

export type ProfileSyncResult = "saved" | "local-only" | "failed";

let profileRevision = 0;
let remoteHydration: Promise<void> | null = null;
let lastHydrationAt = 0;
let remoteSaveQueue: Promise<ProfileSyncResult> = Promise.resolve("local-only");

async function sendProfileToServer(profile: Profile): Promise<ProfileSyncResult> {
  if (!isSupabaseConfigured()) return "local-only";
  try {
    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profile }),
    });
    if (response.status === 401) return "local-only";
    return response.ok ? "saved" : "failed";
  } catch {
    return "failed";
  }
}

function queueProfileSave(profile: Profile) {
  const snapshot = JSON.parse(JSON.stringify(profile)) as Profile;
  remoteSaveQueue = remoteSaveQueue.catch(() => "failed" as const)
    .then(() => sendProfileToServer(snapshot));
}

export function syncProfileToSupabase() {
  return remoteSaveQueue;
}

function hydrateProfileFromServer() {
  if (!isSupabaseConfigured()) return Promise.resolve();
  if (remoteHydration) return remoteHydration;
  if (Date.now() - lastHydrationAt < 2_000) return Promise.resolve();

  const revisionAtStart = profileRevision;
  remoteHydration = (async () => {
    try {
      const response = await fetch("/api/profile", { cache: "no-store" });
      if (!response.ok) return;
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("profile" in result)) return;
      const remoteProfile = (result as { profile: unknown }).profile;
      if (!remoteProfile || typeof remoteProfile !== "object" || revisionAtStart !== profileRevision) return;
      const normalized = parseProfile(JSON.stringify(remoteProfile), null);
      if (!normalized.name) return;
      profileRevision++;
      write(PROFILE_KEY, JSON.stringify(normalized));
    } catch {
      // Keep the browser copy available if the profile endpoint is temporarily unreachable.
    }
  })().finally(() => {
    lastHydrationAt = Date.now();
    remoteHydration = null;
  });
  return remoteHydration;
}

function parseLikes(value: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(value ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && studentIds.has(id)))];
  } catch {
    return [];
  }
}

export function useLikedStudentIds() {
  const { value, isReady } = useBrowserValue(LIKES_KEY);
  return { likedIds: parseLikes(value), isReady };
}

export function getLikedStudentIds() {
  return parseLikes(read(LIKES_KEY));
}

export function addLikedStudent(id: string) {
  if (!studentIds.has(id)) return false;
  const likes = parseLikes(read(LIKES_KEY));
  if (likes.includes(id)) return true;
  return write(LIKES_KEY, JSON.stringify([...likes, id]));
}

export function removeLikedStudent(id: string) {
  if (!studentIds.has(id)) return false;
  const likes = parseLikes(read(LIKES_KEY));
  if (!likes.includes(id)) return true;
  return write(LIKES_KEY, JSON.stringify(likes.filter(likedId => likedId !== id)));
}

function parseBlockedStudentIds(value: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(value ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && studentIds.has(id)))];
  } catch {
    return [];
  }
}

export function useBlockedStudentIds() {
  const { value, isReady } = useBrowserValue(BLOCKED_STUDENTS_KEY);
  return { blockedIds: parseBlockedStudentIds(value), isReady };
}

export function blockStudent(id: string) {
  if (!studentIds.has(id)) return false;
  const blockedIds = parseBlockedStudentIds(read(BLOCKED_STUDENTS_KEY));
  if (blockedIds.includes(id)) return true;
  return write(BLOCKED_STUDENTS_KEY, JSON.stringify([...blockedIds, id]));
}

function text(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function choices(value: unknown, options: string[]) {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string" && options.includes(item)))] : [];
}

function parseStories(value: unknown): ProfileStory[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  return value.flatMap((entry, index): ProfileStory[] => {
    if (!entry || typeof entry !== "object") return [];
    const photo = normalizeProfilePhoto(entry.photo);
    if (!photo || photo.length > MAX_STORY_PHOTO_LENGTH) return [];
    const id = text(entry.id, 80) || `story-${index}`;
    if (ids.has(id)) return [];
    ids.add(id);
    return [{ id, photo, title: text(entry.title, 80) || "New story", caption: text(entry.caption, 240), category: storyCategories.includes(entry.category) ? entry.category : "Pengalaman" }];
  }).slice(0, MAX_PROFILE_STORIES);
}

function parseProfile(value: string | null, legacyName: string | null): Profile {
  let data: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(value ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed as Record<string, unknown>;
  } catch { /* Keep the existing name if an older or malformed record is found. */ }
  const customTags = normalizeCustomProfileTags(data.customTags, { skills: data.skills, goals: data.goals });
  const profile: Profile = {
    ...emptyProfile,
    name: text(data.name, 60) || text(legacyName, 60),
    photo: normalizeProfilePhoto(data.photo),
    birthDate: typeof data.birthDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.birthDate) ? data.birthDate : "",
    bio: text(data.bio, 300),
    education: typeof data.education === "string" && educationLevels.includes(data.education) ? data.education : "",
    school: text(data.school, 200),
    schoolId: text(data.schoolId, 20),
    major: text(data.major, 200),
    majorId: text(data.majorId, 80),
    purposes: choices(data.purposes, purposeOptions),
    hobbies: choices(data.hobbies, hobbyOptions),
    skills: normalizeSubjectChoices(data.skills, "skills", customTags),
    goals: normalizeSubjectChoices(data.goals, "goals", customTags),
    customTags,
    stories: parseStories(data.stories),
  };
  return { ...profile, preview: normalizeProfilePreview(data.preview, profile) };
}

export function useProfile() {
  const record = useBrowserValue(PROFILE_KEY);
  const legacy = useBrowserValue(PROFILE_NAME_KEY);
  const [serverReady, setServerReady] = useState(!isSupabaseConfigured());
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    setServerReady(false);
    void hydrateProfileFromServer().finally(() => { if (active) setServerReady(true); });
    return () => { active = false; };
  }, []);
  return { profile: parseProfile(record.value, legacy.value), isReady: record.isReady && legacy.isReady && serverReady };
}

export function useProfileName() {
  const { profile, isReady } = useProfile();
  return { name: profile.name || null, isReady };
}

export function saveProfile(profile: Profile) {
  if (!profile.name.trim() || profile.name.trim().length > 60) return false;
  const normalized = parseProfile(JSON.stringify(profile), null);
  if (!write(PROFILE_KEY, JSON.stringify(normalized))) return false;
  profileRevision++;
  queueProfileSave(normalized);
  return true;
}

export function saveProfileMedia(media: Partial<Pick<Profile, "photo" | "stories">>) {
  const current = parseProfile(read(PROFILE_KEY), read(PROFILE_NAME_KEY));
  const updated = { ...current,
    photo: "photo" in media ? normalizeProfilePhoto(media.photo) : current.photo,
    stories: "stories" in media ? parseStories(media.stories) : current.stories,
  };
  return saveProfile(updated);
}

export function saveProfilePreview(preview: ProfilePreviewSettings) {
  const current = parseProfile(read(PROFILE_KEY), read(PROFILE_NAME_KEY));
  return saveProfile({ ...current, preview: normalizeProfilePreview(preview, current) });
}

export function appendProfileStories(stories: ProfileStory[]) {
  const current = parseProfile(read(PROFILE_KEY), read(PROFILE_NAME_KEY));
  const added = parseStories(stories);
  if (!added.length || current.stories.length + added.length > MAX_PROFILE_STORIES) return false;
  return saveProfileMedia({ stories: [...current.stories, ...added] });
}

export function updateProfileStory(id: string, patch: Pick<ProfileStory, "title" | "caption" | "category">) {
  const current = parseProfile(read(PROFILE_KEY), read(PROFILE_NAME_KEY));
  if (!current.stories.some(story => story.id === id)) return false;
  return saveProfileMedia({ stories: current.stories.map(story => story.id === id ? { ...story, ...patch } : story) });
}

export function removeProfileStory(id: string) {
  const current = parseProfile(read(PROFILE_KEY), read(PROFILE_NAME_KEY));
  return saveProfileMedia({ stories: current.stories.filter(story => story.id !== id) });
}

export function saveProfileName(name: string) {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 60) return false;
  // Auth metadata is a provisional local fallback. The complete profile is synced
  // after onboarding or an explicit profile edit, so this must not overwrite a saved row.
  const current = parseProfile(read(PROFILE_KEY), read(PROFILE_NAME_KEY));
  return write(PROFILE_KEY, JSON.stringify({ ...current, name: trimmed }));
}

export function getInitials(name: string | null) {
  return name?.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join("").toLocaleUpperCase("id-ID") || "SM";
}

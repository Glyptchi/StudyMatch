"use client";

import { useSyncExternalStore } from "react";
import { students } from "@/lib/dummy-data";

const PROFILE_NAME_KEY = "studymatch.profile-name.v1";
const LIKES_KEY = "studymatch.likes.v1";
const CHANGE_EVENT = "studymatch:storage-change";
const studentIds = new Set(students.map(student => student.id));

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return false;
  }
  // The native storage event only fires in other tabs.
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return true;
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGE_EVENT, notify);
  };
}

function useBrowserValue(key: string) {
  const value = useSyncExternalStore(subscribe, () => read(key), () => null);
  const isReady = useSyncExternalStore(subscribe, () => true, () => false);
  return { value, isReady };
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

export function addLikedStudent(id: string) {
  if (!studentIds.has(id)) return false;
  const likes = parseLikes(read(LIKES_KEY));
  if (likes.includes(id)) return true;
  return write(LIKES_KEY, JSON.stringify([...likes, id]));
}

export function useProfileName() {
  const { value, isReady } = useBrowserValue(PROFILE_NAME_KEY);
  return { name: value?.trim().slice(0, 60) || null, isReady };
}

export function saveProfileName(name: string) {
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= 60 && write(PROFILE_NAME_KEY, trimmed);
}

export function getInitials(name: string | null) {
  return name?.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join("").toLocaleUpperCase("id-ID") || "SM";
}

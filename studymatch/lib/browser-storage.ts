"use client";

import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "studymatch:storage-change";

export function readBrowserValue(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

export function writeBrowserValues(values: Record<string, string>) {
  try {
    const previous = Object.keys(values).map(key => [key, window.localStorage.getItem(key)] as const);
    try {
      for (const [key, value] of Object.entries(values)) window.localStorage.setItem(key, value);
    } catch {
      // Keep the request and its automatic like together if storage is full.
      for (const [key, value] of previous) {
        try { if (value === null) window.localStorage.removeItem(key); else window.localStorage.setItem(key, value); } catch { /* Storage may be disabled entirely. */ }
      }
      return false;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch { return false; }
}

export function writeBrowserValue(key: string, value: string) {
  return writeBrowserValues({ [key]: value });
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE_EVENT, notify);
  return () => { window.removeEventListener("storage", notify); window.removeEventListener(CHANGE_EVENT, notify); };
}

export function useBrowserValue(key: string) {
  const value = useSyncExternalStore(subscribe, () => readBrowserValue(key), () => null);
  const isReady = useSyncExternalStore(subscribe, () => true, () => false);
  return { value, isReady };
}

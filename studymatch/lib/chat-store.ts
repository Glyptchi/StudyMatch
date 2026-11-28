"use client";

import { useMemo } from "react";
import { students } from "@/lib/dummy-data";
import { getLikedStudentIds, LIKES_KEY } from "@/lib/browser-store";
import { readBrowserValue, useBrowserValue, writeBrowserValue, writeBrowserValues } from "@/lib/browser-storage";

export const MAX_OPENING_LENGTH = 500;
export const MAX_CHAT_MESSAGE_LENGTH = 1000;
const CHAT_KEY = "studymatch.chats.v1";
const studentIds = new Set(students.map(student => student.id));

export type ChatMessage = { id: string; text: string; mine: boolean };
export type Conversation = {
  studentId: string;
  direction: "incoming" | "outgoing";
  status: "pending" | "active" | "declined";
  updatedAt: string;
  messages: ChatMessage[];
};
type Conversations = Record<string, Conversation>;
type Result = { ok: true } | { ok: false; error: string };

// One established chat and one received request make both states reviewable.
const initialConversations: Conversations = {
  raka: { studentId: "raka", direction: "incoming", status: "active", updatedAt: "2026-11-27T09:00:00.000Z", messages: [{ id: "raka-1", text: "Hai! Tertarik belajar Python bareng?", mine: false }, { id: "raka-2", text: "Boleh! Aku juga lagi belajar Python.", mine: true }] },
  dinda: { studentId: "dinda", direction: "incoming", status: "pending", updatedAt: "2026-11-27T10:00:00.000Z", messages: [{ id: "dinda-1", text: "Hai! Aku lagi cari teman brainstorming UI/UX. Mau diskusi ide projek bareng?", mine: false }] },
};

function parseConversations(raw: string | null): Conversations {
  const result = { ...initialConversations };
  try {
    const data: unknown = JSON.parse(raw ?? "{}");
    if (!data || typeof data !== "object" || Array.isArray(data)) return result;
    for (const [id, value] of Object.entries(data)) {
      if (!studentIds.has(id) || !value || typeof value !== "object") continue;
      const entry = value as Partial<Conversation>;
      // Read the old approval-based status too, but only a real reply unlocks chat.
      if (!["pending", "active", "accepted", "declined"].includes(entry.status ?? "") || !["incoming", "outgoing"].includes(entry.direction ?? "") || !Array.isArray(entry.messages)) continue;
      const messages = entry.messages.slice(-200).flatMap((message, index): ChatMessage[] => {
        if (!message || typeof message.text !== "string" || !message.text.trim() || typeof message.mine !== "boolean") return [];
        return [{ id: typeof message.id === "string" ? message.id.slice(0, 80) : `${id}-${index}`, text: message.text.trim().slice(0, MAX_CHAT_MESSAGE_LENGTH), mine: message.mine }];
      });
      if (!messages.length) continue;
      const exchangedReplies = messages.some(message => message.mine) && messages.some(message => !message.mine);
      const status: Conversation["status"] = entry.status === "declined" ? "declined" : exchangedReplies ? "active" : "pending";
      const direction = entry.direction as Conversation["direction"];
      if (messages[0].mine !== (direction === "outgoing")) continue;
      result[id] = { studentId: id, direction, status, updatedAt: typeof entry.updatedAt === "string" && !Number.isNaN(Date.parse(entry.updatedAt)) ? entry.updatedAt : "2026-11-27T00:00:00.000Z", messages };
    }
  } catch { /* Keep the sample conversations when the saved record is malformed. */ }
  return result;
}

export function useConversations() {
  const { value, isReady } = useBrowserValue(CHAT_KEY);
  const conversations = useMemo(() => parseConversations(value), [value]);
  return { conversations, isReady };
}

function readConversations() { return parseConversations(readBrowserValue(CHAT_KEY)); }
function messageId() { return globalThis.crypto?.randomUUID?.() ?? `message-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
const storageError: Result = { ok: false, error: "Pesan belum bisa disimpan. Coba lagi, ya." };

export function sendOpeningRequest(studentId: string, text: string): Result {
  const message = text.trim();
  if (!studentIds.has(studentId) || !message || message.length > MAX_OPENING_LENGTH) return { ok: false, error: `Isi pesan pembuka, maksimal ${MAX_OPENING_LENGTH} karakter.` };
  const conversations = readConversations();
  if (conversations[studentId]) return { ok: false, error: "Pesan atau percakapan dengan orang ini sudah ada." };
  const entry: Conversation = { studentId, direction: "outgoing", status: "pending", updatedAt: new Date().toISOString(), messages: [{ id: messageId(), text: message, mine: true }] };
  const likes = [...new Set([...getLikedStudentIds(), studentId])];
  return writeBrowserValues({ [CHAT_KEY]: JSON.stringify({ ...conversations, [studentId]: entry }), [LIKES_KEY]: JSON.stringify(likes) }) ? { ok: true } : storageError;
}

// Explicit demo action that inserts an actual peer reply; never runs automatically.
export function simulateIncomingReply(studentId: string, text: string): Result {
  const conversations = readConversations();
  const entry = conversations[studentId];
  if (!entry || entry.status !== "pending" || entry.direction !== "outgoing") return { ok: false, error: "Tidak ada pesan terkirim yang menunggu balasan." };
  const message = text.trim();
  if (!message || message.length > MAX_CHAT_MESSAGE_LENGTH) return { ok: false, error: `Isi balasan, maksimal ${MAX_CHAT_MESSAGE_LENGTH} karakter.` };
  if (entry.messages.length >= 200) return { ok: false, error: "Percakapan demo sudah penuh." };
  return writeBrowserValue(CHAT_KEY, JSON.stringify({ ...conversations, [studentId]: { ...entry, status: "active", messages: [...entry.messages, { id: messageId(), text: message, mine: false }], updatedAt: new Date().toISOString() } })) ? { ok: true } : storageError;
}

export function sendChatMessage(studentId: string, text: string): Result {
  const conversations = readConversations();
  const entry = conversations[studentId];
  if (!entry || entry.status === "declined" || (entry.status === "pending" && entry.direction === "outgoing")) return { ok: false, error: "Tunggu balasan sebelum mengirim pesan lagi." };
  const message = text.trim();
  if (!message || message.length > MAX_CHAT_MESSAGE_LENGTH) return { ok: false, error: `Pesan maksimal ${MAX_CHAT_MESSAGE_LENGTH} karakter.` };
  if (entry.messages.length >= 200) return { ok: false, error: "Percakapan demo sudah penuh." };
  return writeBrowserValue(CHAT_KEY, JSON.stringify({ ...conversations, [studentId]: { ...entry, status: "active", messages: [...entry.messages, { id: messageId(), text: message, mine: true }], updatedAt: new Date().toISOString() } })) ? { ok: true } : storageError;
}

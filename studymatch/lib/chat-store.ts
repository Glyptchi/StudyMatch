"use client";

import { useMemo } from "react";
import { students } from "@/lib/dummy-data";
import { getLikedStudentIds, LIKES_KEY } from "@/lib/browser-store";
import { readBrowserValue, useBrowserValue, writeBrowserValue, writeBrowserValues } from "@/lib/browser-storage";
import { MAX_CHAT_ATTACHMENTS, normalizeChatAttachments, removeChatAttachmentFiles, saveChatAttachmentFiles, type ChatAttachment, type PreparedChatAttachment } from "@/lib/chat-attachments";

export const MAX_OPENING_LENGTH = 500;
export const MAX_CHAT_MESSAGE_LENGTH = 1000;
const CHAT_KEY = "studymatch.chats.v1";
const studentIds = new Set(students.map(student => student.id));

export type ChatMessage = { id: string; text: string; mine: boolean; attachments?: ChatAttachment[] };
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
  sadhu: { studentId: "sadhu", direction: "incoming", status: "active", updatedAt: "2026-11-27T09:00:00.000Z", messages: [{ id: "sadhu-1", text: "Hai! Mau bahas soal fisika bareng minggu ini?", mine: false }, { id: "sadhu-2", text: "Boleh! Aku juga lagi cari teman belajar fisika.", mine: true }] },
  kenzo: { studentId: "kenzo", direction: "incoming", status: "pending", updatedAt: "2026-11-27T10:00:00.000Z", messages: [{ id: "kenzo-1", text: "Hai! Aku lagi cari teman diskusi ide lomba. Mau brainstorming konsep prototipe bareng?", mine: false }] },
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
        if (!message || typeof message.text !== "string" || typeof message.mine !== "boolean") return [];
        const attachments = normalizeChatAttachments(message.attachments);
        if (!message.text.trim() && !attachments.length) return [];
        return [{ id: typeof message.id === "string" ? message.id.slice(0, 80) : `${id}-${index}`, text: message.text.trim().slice(0, MAX_CHAT_MESSAGE_LENGTH), mine: message.mine, ...(attachments.length ? { attachments } : {}) }];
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
const sendingAttachments = new Set<string>();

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

export function sendChatMessage(studentId: string, text: string, files: ChatAttachment[] = []): Result {
  const conversations = readConversations();
  const entry = conversations[studentId];
  if (!entry || entry.status === "declined" || (entry.status === "pending" && entry.direction === "outgoing")) return { ok: false, error: "Tunggu balasan sebelum mengirim pesan lagi." };
  const message = text.trim();
  const attachments = normalizeChatAttachments(files);
  if (files.length > MAX_CHAT_ATTACHMENTS || attachments.length !== files.length) return { ok: false, error: "Lampiran tidak valid. Pilih ulang file, ya." };
  if ((!message && !attachments.length) || message.length > MAX_CHAT_MESSAGE_LENGTH) return { ok: false, error: `Isi pesan atau pilih lampiran. Pesan maksimal ${MAX_CHAT_MESSAGE_LENGTH} karakter.` };
  if (entry.messages.length >= 200) return { ok: false, error: "Percakapan demo sudah penuh." };
  return writeBrowserValue(CHAT_KEY, JSON.stringify({ ...conversations, [studentId]: { ...entry, status: "active", messages: [...entry.messages, { id: messageId(), text: message, mine: true, ...(attachments.length ? { attachments } : {}) }], updatedAt: new Date().toISOString() } })) ? { ok: true } : storageError;
}

export async function sendChatAttachmentMessage(studentId: string, text: string, files: PreparedChatAttachment[]): Promise<Result> {
  if (!files.length) return sendChatMessage(studentId, text);
  if (sendingAttachments.has(studentId)) return { ok: false, error: "Lampiran sedang dikirim. Tunggu sebentar, ya." };
  const entry = readConversations()[studentId];
  if (!entry || entry.status === "declined" || (entry.status === "pending" && entry.direction === "outgoing")) return { ok: false, error: "Tunggu balasan sebelum mengirim pesan lagi." };
  if (text.trim().length > MAX_CHAT_MESSAGE_LENGTH || entry.messages.length >= 200) return { ok: false, error: "Pesan terlalu panjang atau percakapan demo sudah penuh." };
  const attachments = normalizeChatAttachments(files.map(file => file.attachment));
  if (files.length > MAX_CHAT_ATTACHMENTS || attachments.length !== files.length || files.some(file => !(file.blob instanceof Blob) || file.blob.size !== file.attachment.size || file.blob.type !== file.attachment.type)) return { ok: false, error: "Lampiran tidak valid. Pilih ulang file, ya." };
  sendingAttachments.add(studentId);
  try {
    // Store binary files first; messages retain only small, backend-ready metadata.
    await saveChatAttachmentFiles(files);
    const result = sendChatMessage(studentId, text, attachments);
    if (!result.ok) await removeChatAttachmentFiles(attachments.map(file => file.id)).catch(() => {});
    return result;
  } catch {
    return { ok: false, error: "Lampiran belum bisa disimpan. Periksa ruang penyimpanan browser, lalu coba lagi." };
  } finally {
    sendingAttachments.delete(studentId);
  }
}

export function getChatMessagePreview(message: ChatMessage) {
  if (message.text) return message.text;
  const files = message.attachments ?? [];
  return files.length > 1 ? `${files.length} lampiran` : files[0]?.kind === "image" ? "Foto" : files[0]?.name ?? "Lampiran";
}

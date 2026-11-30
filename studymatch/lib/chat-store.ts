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
  sadhu: { studentId: "sadhu", direction: "incoming", status: "active", updatedAt: "2026-11-27T09:00:00.000Z", messages: [{ id: "sadhu-1", text: "Hi! Want to work through some physics problems together this week?", mine: false }, { id: "sadhu-2", text: "Sure! I've been looking for a physics study partner too.", mine: true }] },
  kenzo: { studentId: "kenzo", direction: "incoming", status: "pending", updatedAt: "2026-11-27T10:00:00.000Z", messages: [{ id: "kenzo-1", text: "Hi! I'm looking for someone to discuss competition ideas with. Want to brainstorm a prototype together?", mine: false }] },
};

// Translate only the original demo messages when reading an existing browser save.
const legacyDemoTexts: Record<string, string> = {
  "sadhu-1": "Hai! Mau bahas soal fisika bareng minggu ini?",
  "sadhu-2": "Boleh! Aku juga lagi cari teman belajar fisika.",
  "kenzo-1": "Hai! Aku lagi cari teman diskusi ide lomba. Mau brainstorming konsep prototipe bareng?",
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
        const demo = initialConversations[id]?.messages.find(sample => sample.id === message.id);
        const text = demo && legacyDemoTexts[demo.id] === message.text.trim() ? demo.text : message.text.trim();
        return [{ id: typeof message.id === "string" ? message.id.slice(0, 80) : `${id}-${index}`, text: text.slice(0, MAX_CHAT_MESSAGE_LENGTH), mine: message.mine, ...(attachments.length ? { attachments } : {}) }];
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
const storageError: Result = { ok: false, error: "Couldn't save your message. Please try again." };
const sendingAttachments = new Set<string>();

export function sendOpeningRequest(studentId: string, text: string): Result {
  const message = text.trim();
  if (!studentIds.has(studentId) || !message || message.length > MAX_OPENING_LENGTH) return { ok: false, error: `Write an opening message, up to ${MAX_OPENING_LENGTH} characters.` };
  const conversations = readConversations();
  if (conversations[studentId]) return { ok: false, error: "You already have a message or conversation with this person." };
  const entry: Conversation = { studentId, direction: "outgoing", status: "pending", updatedAt: new Date().toISOString(), messages: [{ id: messageId(), text: message, mine: true }] };
  const likes = [...new Set([...getLikedStudentIds(), studentId])];
  return writeBrowserValues({ [CHAT_KEY]: JSON.stringify({ ...conversations, [studentId]: entry }), [LIKES_KEY]: JSON.stringify(likes) }) ? { ok: true } : storageError;
}

// Explicit demo action that inserts an actual peer reply; never runs automatically.
export function simulateIncomingReply(studentId: string, text: string): Result {
  const conversations = readConversations();
  const entry = conversations[studentId];
  if (!entry || entry.status !== "pending" || entry.direction !== "outgoing") return { ok: false, error: "There is no outgoing message waiting for a reply." };
  const message = text.trim();
  if (!message || message.length > MAX_CHAT_MESSAGE_LENGTH) return { ok: false, error: `Write a reply, up to ${MAX_CHAT_MESSAGE_LENGTH} characters.` };
  if (entry.messages.length >= 200) return { ok: false, error: "This demo conversation is full." };
  return writeBrowserValue(CHAT_KEY, JSON.stringify({ ...conversations, [studentId]: { ...entry, status: "active", messages: [...entry.messages, { id: messageId(), text: message, mine: false }], updatedAt: new Date().toISOString() } })) ? { ok: true } : storageError;
}

export function sendChatMessage(studentId: string, text: string, files: ChatAttachment[] = []): Result {
  const conversations = readConversations();
  const entry = conversations[studentId];
  if (!entry || entry.status === "declined" || (entry.status === "pending" && entry.direction === "outgoing")) return { ok: false, error: "Wait for a reply before sending another message." };
  const message = text.trim();
  const attachments = normalizeChatAttachments(files);
  if (files.length > MAX_CHAT_ATTACHMENTS || attachments.length !== files.length) return { ok: false, error: "Invalid attachments. Please select your files again." };
  if ((!message && !attachments.length) || message.length > MAX_CHAT_MESSAGE_LENGTH) return { ok: false, error: `Write a message or choose an attachment. Messages can be up to ${MAX_CHAT_MESSAGE_LENGTH} characters.` };
  if (entry.messages.length >= 200) return { ok: false, error: "This demo conversation is full." };
  return writeBrowserValue(CHAT_KEY, JSON.stringify({ ...conversations, [studentId]: { ...entry, status: "active", messages: [...entry.messages, { id: messageId(), text: message, mine: true, ...(attachments.length ? { attachments } : {}) }], updatedAt: new Date().toISOString() } })) ? { ok: true } : storageError;
}

export async function sendChatAttachmentMessage(studentId: string, text: string, files: PreparedChatAttachment[]): Promise<Result> {
  if (!files.length) return sendChatMessage(studentId, text);
  if (sendingAttachments.has(studentId)) return { ok: false, error: "Attachments are being sent. Please wait." };
  const entry = readConversations()[studentId];
  if (!entry || entry.status === "declined" || (entry.status === "pending" && entry.direction === "outgoing")) return { ok: false, error: "Wait for a reply before sending another message." };
  if (text.trim().length > MAX_CHAT_MESSAGE_LENGTH || entry.messages.length >= 200) return { ok: false, error: "Your message is too long or this demo conversation is full." };
  const attachments = normalizeChatAttachments(files.map(file => file.attachment));
  if (files.length > MAX_CHAT_ATTACHMENTS || attachments.length !== files.length || files.some(file => !(file.blob instanceof Blob) || file.blob.size !== file.attachment.size || file.blob.type !== file.attachment.type)) return { ok: false, error: "Invalid attachments. Please select your files again." };
  sendingAttachments.add(studentId);
  try {
    // Store binary files first; messages retain only small, backend-ready metadata.
    await saveChatAttachmentFiles(files);
    const result = sendChatMessage(studentId, text, attachments);
    if (!result.ok) await removeChatAttachmentFiles(attachments.map(file => file.id)).catch(() => {});
    return result;
  } catch {
    return { ok: false, error: "Couldn't save your attachments. Check your browser storage, then try again." };
  } finally {
    sendingAttachments.delete(studentId);
  }
}

export function getChatMessagePreview(message: ChatMessage) {
  if (message.text) return message.text;
  const files = message.attachments ?? [];
  return files.length > 1 ? `${files.length} attachments` : files[0]?.kind === "image" ? "Photo" : files[0]?.name ?? "Attachment";
}

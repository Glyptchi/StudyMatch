import { prepareProfilePhoto } from "@/lib/profile-photo";

export const MAX_CHAT_ATTACHMENTS = 5;
export const MAX_CHAT_FILE_SIZE = 10 * 1024 * 1024;
export const CHAT_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";
const documentTypes: Record<string, string> = {
  pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain", csv: "text/csv", rtf: "application/rtf",
  odt: "application/vnd.oasis.opendocument.text", ods: "application/vnd.oasis.opendocument.spreadsheet", odp: "application/vnd.oasis.opendocument.presentation",
};
export const CHAT_DOCUMENT_ACCEPT = Object.keys(documentTypes).map(extension => `.${extension}`).join(",");
const imageTypes = new Set(CHAT_PHOTO_ACCEPT.split(","));
const allowedTypes = new Set([...imageTypes, ...Object.values(documentTypes)]);

export type ChatAttachment = { id: string; name: string; type: string; size: number; kind: "image" | "document" };
export type PreparedChatAttachment = { attachment: ChatAttachment; blob: Blob };
const safeName = (name: string) => name.replace(/[\x00-\x1f\x7f/\\]/g, "").trim().slice(0, 160) || "Attachment";

export function normalizeChatAttachments(value: unknown): ChatAttachment[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.slice(0, MAX_CHAT_ATTACHMENTS).flatMap((item): ChatAttachment[] => {
    if (!item || typeof item !== "object") return [];
    const data = item as Record<string, unknown>;
    if (typeof data.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(data.id) || seen.has(data.id)
      || typeof data.name !== "string" || !data.name.trim() || typeof data.type !== "string" || !allowedTypes.has(data.type)
      || typeof data.size !== "number" || !Number.isInteger(data.size) || data.size <= 0 || data.size > MAX_CHAT_FILE_SIZE
      || (data.kind !== "image" && data.kind !== "document")
      || data.kind !== (imageTypes.has(data.type) ? "image" : "document")) return [];
    seen.add(data.id);
    return [{ id: data.id, name: safeName(data.name), type: data.type, size: data.size, kind: data.kind }];
  });
}

export function formatChatFileSize(size: number) {
  return size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}

export async function prepareChatAttachment(file: File): Promise<PreparedChatAttachment> {
  if (!file.size) throw new Error("This file is empty. Please choose another.");
  if (file.size > MAX_CHAT_FILE_SIZE) throw new Error("Each attachment must be 10 MB or smaller.");
  let blob: Blob;
  let name = safeName(file.name);
  const kind = imageTypes.has(file.type) ? "image" : "document";
  if (kind === "image") {
    const photo = await prepareProfilePhoto(file, { maxDimension: 1600, maxLength: 1_000_000, quality: 0.85 });
    const bytes = Uint8Array.from(atob(photo.split(",")[1]), character => character.charCodeAt(0));
    blob = new Blob([bytes], { type: "image/jpeg" });
    name = `${name.replace(/\.[^.]+$/, "").slice(0, 156)}.jpg`;
  } else {
    const extension = file.name.split(".").at(-1)?.toLowerCase() ?? "";
    const type = documentTypes[extension];
    if (!type) throw new Error("Choose JPG/PNG/WebP photos, PDF, Office documents, TXT, CSV, RTF, or OpenDocument files.");
    blob = new Blob([file], { type });
  }
  const id = `attachment-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
  return { attachment: { id, name, type: blob.type, size: blob.size, kind }, blob };
}

let database: Promise<IDBDatabase> | undefined;
function openDatabase(): Promise<IDBDatabase> {
  if (database) return database;
  database = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("Attachment storage isn't available in this browser.")); return; }
    const request = indexedDB.open("studymatch.attachments.v1", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); database = undefined; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Attachment storage is busy. Close other StudyMatch tabs, then try again."));
  }).catch(error => { database = undefined; throw error; });
  return database;
}

export async function saveChatAttachmentFiles(files: PreparedChatAttachment[]) {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("files", "readwrite");
    for (const file of files) transaction.objectStore("files").put(file.blob, file.attachment.id);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Couldn't save the attachment."));
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function readChatAttachmentFile(id: string): Promise<Blob | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("files", "readonly");
    const request = transaction.objectStore("files").get(id);
    request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null);
    request.onerror = () => reject(request.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function removeChatAttachmentFiles(ids: string[]) {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("files", "readwrite");
    for (const id of ids) transaction.objectStore("files").delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

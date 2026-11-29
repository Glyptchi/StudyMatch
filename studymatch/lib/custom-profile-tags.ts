import { MAX_CUSTOM_SUBJECT_LENGTH, MAX_CUSTOM_SUBJECTS, subjectOptions, type CustomProfileTag, type CustomSubjectField } from "@/lib/profile-data";

export const subjectKey = (label: string) => label.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
const blockedWords = new Set(["kontol", "memek", "ngentot", "ngewe", "bokep", "fuck", "fucking", "shit", "bitch"]);

export function validateCustomSubject(value: unknown): { ok: true; label: string } | { ok: false; error: string } {
  if (typeof value !== "string") return { ok: false, error: "Isi nama bidang dulu, ya." };
  const label = value.normalize("NFKC").trim().replace(/\s+/gu, " ");
  const length = Array.from(label).length;
  if (length < 2 || length > MAX_CUSTOM_SUBJECT_LENGTH) return { ok: false, error: `Nama bidang harus 2–${MAX_CUSTOM_SUBJECT_LENGTH} karakter.` };
  if (/[\p{Cc}\p{Cf}]/u.test(value) || !/^[\p{L}\p{M}\p{N} &+.#()/'’\-]+$/u.test(label) || !/\p{L}/u.test(label)
    || /(?:https?:|www\.|[\p{L}\p{N}-]+\.(?:com|net|org|id|io|dev|app|xyz)\b)/iu.test(label)
    || /\d(?:[\s()+.\-]*\d){6,}/u.test(label)) {
    return { ok: false, error: "Gunakan nama bidang, tanpa tautan, kontak, atau kode." };
  }
  const words = subjectKey(label).split(/[^\p{L}\p{N}]+/u);
  if (words.some(word => blockedWords.has(word))) return { ok: false, error: "Gunakan nama bidang belajar yang pantas, ya." };
  return { ok: true, label };
}

export function normalizeCustomProfileTags(value: unknown, selections: { skills: unknown; goals: unknown }): CustomProfileTag[] {
  if (!Array.isArray(value)) return [];
  const result: CustomProfileTag[] = [];
  const known = new Set(subjectOptions.map(subjectKey));
  const seen = new Set<string>();
  const counts = { skills: 0, goals: 0 };
  for (const item of value.slice(0, 100)) {
    if (!item || typeof item !== "object") continue;
    const tag = item as Record<string, unknown>;
    if (tag.field !== "skills" && tag.field !== "goals") continue;
    const field = tag.field;
    const checked = validateCustomSubject(tag.label);
    if (!checked.ok || counts[field] >= MAX_CUSTOM_SUBJECTS) continue;
    const key = subjectKey(checked.label);
    const selected = selections[field];
    if (known.has(key) || seen.has(`${field}:${key}`) || !Array.isArray(selected)
      || !selected.some(label => typeof label === "string" && subjectKey(label) === key)) continue;
    seen.add(`${field}:${key}`);
    counts[field]++;
    result.push({ field, label: checked.label });
  }
  return result;
}

export function normalizeSubjectChoices(value: unknown, field: CustomSubjectField, customTags: CustomProfileTag[]) {
  if (!Array.isArray(value)) return [];
  const allowed = new Map([...subjectOptions, ...customTags.filter(tag => tag.field === field).map(tag => tag.label)].map(label => [subjectKey(label), label]));
  return [...new Set(value.slice(0, 100).flatMap(label => {
    const canonical = typeof label === "string" ? allowed.get(subjectKey(label)) : undefined;
    return canonical ? [canonical] : [];
  }))];
}

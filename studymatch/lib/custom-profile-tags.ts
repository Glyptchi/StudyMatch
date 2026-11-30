import { MAX_CUSTOM_SUBJECT_LENGTH, MAX_CUSTOM_SUBJECTS, subjectOptions, type CustomProfileTag, type CustomSubjectField } from "@/lib/profile-data";
import { profileLabel } from "@/lib/profile-labels";

export const subjectKey = (label: string) => label.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
const blockedWords = new Set(["kontol", "memek", "ngentot", "ngewe", "bokep", "fuck", "fucking", "shit", "bitch"]);

export function validateCustomSubject(value: unknown): { ok: true; label: string } | { ok: false; error: string } {
  if (typeof value !== "string") return { ok: false, error: "Please enter a subject name." };
  const label = value.normalize("NFKC").trim().replace(/\s+/gu, " ");
  const length = Array.from(label).length;
  if (length < 2 || length > MAX_CUSTOM_SUBJECT_LENGTH) return { ok: false, error: `Subject names must be 2–${MAX_CUSTOM_SUBJECT_LENGTH} characters.` };
  if (/[\p{Cc}\p{Cf}]/u.test(value) || !/^[\p{L}\p{M}\p{N} &+.#()/'’\-]+$/u.test(label) || !/\p{L}/u.test(label)
    || /(?:https?:|www\.|[\p{L}\p{N}-]+\.(?:com|net|org|id|io|dev|app|xyz)\b)/iu.test(label)
    || /\d(?:[\s()+.\-]*\d){6,}/u.test(label)) {
    return { ok: false, error: "Use a subject name without links, contact details, or code." };
  }
  const words = subjectKey(label).split(/[^\p{L}\p{N}]+/u);
  if (words.some(word => blockedWords.has(word))) return { ok: false, error: "Please use an appropriate learning subject." };
  return { ok: true, label };
}

export function normalizeCustomProfileTags(value: unknown, selections: { skills: unknown; goals: unknown }): CustomProfileTag[] {
  if (!Array.isArray(value)) return [];
  const result: CustomProfileTag[] = [];
  const known = new Set(subjectOptions.flatMap(label => [subjectKey(label), subjectKey(profileLabel(label))]));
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
  const allowed = new Map([
    ...subjectOptions.flatMap(label => [[subjectKey(label), label], [subjectKey(profileLabel(label)), label]]),
    ...customTags.filter(tag => tag.field === field).map(tag => [subjectKey(tag.label), tag.label]),
  ].map(([key, label]) => [key, label]));
  return [...new Set(value.slice(0, 100).flatMap(label => {
    const canonical = typeof label === "string" ? allowed.get(subjectKey(label)) : undefined;
    return canonical ? [canonical] : [];
  }))];
}

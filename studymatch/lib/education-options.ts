// Change the version when catalogue results/order change, to refresh browser caches.
export const EDUCATION_CATALOG_VERSION = "2024-2";

export const educationLevels = ["SMP / sederajat", "SMA / SMK / sederajat", "Diploma", "S1", "S2", "S3", "Profesi", "Spesialis", "Belajar mandiri"];

export const universityLevels: Record<string, readonly string[]> = {
  Diploma: ["D1", "D2", "D3", "D4"], S1: ["S1"], S2: ["S2", "S2 Terapan"],
  S3: ["S3", "S3 Terapan"], Profesi: ["Profesi"], Spesialis: ["Sp-1", "Sp-2"],
};

export function isUniversityLevel(level: string) {
  return Object.hasOwn(universityLevels, level);
}

export type EducationValue = {
  education: string; school: string; schoolId: string; major: string; majorId: string;
};
export type UniversityOption = { id: string; name: string; province: string };
export type ProgramOption = { id: string; name: string; level: string };
export type EducationOptions<T> = { items: T[]; total: number };

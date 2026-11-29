import type { EducationValue } from "@/lib/education-options";
export { educationLevels } from "@/lib/education-options";

export const hobbyOptions = ["Desain", "Programming", "Musik", "Film", "Membaca", "Gaming", "Olahraga", "Fotografi", "Menulis", "Traveling", "Sejarah", "Self improvement", "Hewan & Tumbuhan"];
export const subjectOptions = [
  "Matematika", "Biology", "Fisika", "Ekonomi", "Politik", "Public Speaking", "Sastra", "Teknologi",
  "Bisnis", "Seni", "Musik"
];
export const purposeOptions = [
  "Lomba & kompetisi", "Belajar akademik", "Persiapan ujian",
  "Partner belajar", "Networking", "Berbagi ilmu", "Skripsi & riset",
];
export const storyCategories = ["Prestasi", "Pengalaman", "Sertifikat", "Karya & minat"] as const;
export const MAX_PROFILE_STORIES = 6;
export const MAX_STORY_PHOTO_LENGTH = 160_000;
export const MAX_PREVIEW_TAGS = 5;
export const MAX_CUSTOM_SUBJECTS = 3;
export const MAX_CUSTOM_SUBJECT_LENGTH = 30;

export type CustomSubjectField = "skills" | "goals";
export type CustomProfileTag = { field: CustomSubjectField; label: string };

export type ProfilePreviewSettings = {
  showEducation: boolean;
  showSchool: boolean;
  showBio: boolean;
  // null follows the current profile automatically; [] deliberately hides all tags.
  tags: string[] | null;
};
export const defaultPreviewSettings: ProfilePreviewSettings = {
  showEducation: true, showSchool: true, showBio: false, tags: null,
};

export type ProfileStory = {
  id: string;
  photo: string;
  title: string;
  caption: string;
  category: (typeof storyCategories)[number];
  sourceUrl?: string;
};

export type Profile = EducationValue & {
  name: string;
  photo: string;
  birthDate: string;
  bio: string;
  purposes: string[];
  hobbies: string[];
  skills: string[];
  goals: string[];
  customTags?: CustomProfileTag[];
  stories: ProfileStory[];
  preview: ProfilePreviewSettings;
};

export const emptyProfile: Profile = {
  name: "", photo: "", birthDate: "", bio: "", education: "", school: "", schoolId: "", major: "", majorId: "", purposes: [], hobbies: [], skills: [], goals: [], customTags: [], stories: [], preview: defaultPreviewSettings,
};

export function getAge(birthDate: string, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || !today || birthDate > today) return null;
  const [year, month, day] = birthDate.split("-").map(Number);
  const days = [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > days[month - 1]) return null;
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);
  const beforeBirthday = currentMonth < month || (currentMonth === month && currentDay < day);
  return currentYear - year - (beforeBirthday ? 1 : 0);
}

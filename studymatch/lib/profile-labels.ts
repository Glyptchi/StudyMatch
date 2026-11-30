// Keep stored option values stable while presenting the interface in English.
const labels: Record<string, string> = {
  Desain: "Design", Musik: "Music", Film: "Movies", Membaca: "Reading",
  Olahraga: "Sports", Fotografi: "Photography", Menulis: "Writing", Sejarah: "History",
  "Self improvement": "Self-improvement", "Hewan & Tumbuhan": "Animals & plants",
  Matematika: "Mathematics", Fisika: "Physics", Ekonomi: "Economics", Politik: "Politics",
  Sastra: "Literature", Teknologi: "Technology", Bisnis: "Business", Seni: "Art",
  "Bahasa Asing": "Foreign languages", "Bahasa Inggris": "English", "Desain Grafis": "Graphic design",
  "Lomba & kompetisi": "Competitions", "Belajar akademik": "Academic learning",
  "Persiapan ujian": "Exam preparation", "Partner belajar": "Study partners",
  "Berbagi ilmu": "Sharing knowledge", "Skripsi & riset": "Thesis & research",
  Riset: "Research", Penelitian: "Research", Algoritma: "Algorithms", Robotika: "Robotics",
  Kewirausahaan: "Entrepreneurship", Social: "Social",
  Prestasi: "Achievements", Pengalaman: "Experiences", Sertifikat: "Certificates",
  "Karya & minat": "Projects & interests",
  "SMP / sederajat": "Junior high school",
  "SMA / SMK / sederajat": "Senior / vocational high school",
  Diploma: "Diploma", S1: "Bachelor's degree", S2: "Master's degree", S3: "Doctoral degree",
  Profesi: "Professional degree", Spesialis: "Specialist degree", "Belajar mandiri": "Self-taught",
  "S2 Terapan": "Applied master's degree", "S3 Terapan": "Applied doctoral degree",
  "Sp-1": "Specialist degree", "Sp-2": "Advanced specialist degree",
};

export function profileLabel(value: string) {
  return Object.hasOwn(labels, value) ? labels[value] : value;
}

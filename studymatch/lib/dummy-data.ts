import type { ProfileStory } from "@/lib/profile-data";

const demoStories: ProfileStory[] = [
  { id: "robot", photo: "/stories/robot.jpg", title: "Eksperimen robotika", category: "Pengalaman", caption: "Belajar merakit prototipe dan mencoba sensor bersama tim. Paling seru saat akhirnya berhasil jalan!", sourceUrl: "https://unsplash.com/photos/a-close-up-of-a-circuit-board-ebuujxV-S7M" },
  { id: "team", photo: "/stories/team.jpg", title: "Projek bareng tim", category: "Karya & minat", caption: "Diskusi, bagi tugas, dan saling bantu menyelesaikan sebuah projek kecil. Selalu ada hal baru yang bisa dipelajari.", sourceUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c" },
  { id: "graduation", photo: "/stories/graduation.jpg", title: "Momen pencapaian", category: "Prestasi", caption: "Merayakan satu langkah dalam perjalanan belajar. Masih banyak hal baru yang ingin dicoba.", sourceUrl: "https://unsplash.com/photos/a-woman-in-a-graduation-gown-holding-a-diploma-ZS0Zeej3spE" },
  { id: "style", photo: "/stories/style.jpg", title: "Eksplorasi streetwear", category: "Karya & minat", caption: "Suka bereksperimen dengan warna dan outfit. Inspirasi desain bisa datang dari mana saja.", sourceUrl: "https://unsplash.com/photos/man-wearing-orange-jacket-and-white-hat-sitting-on-pavement-QW9FrzPj70U" },
];

export const students = [
  { id: "nadia", name: "Nadia Putri", initials: "NP", photo: "/profiles/nadia.webp", major: "Informatika", university: "Universitas Indonesia", birthDate: "2003-04-12", education: "S1", bio: "Lagi belajar React dan cari teman diskusi buat persiapan UTS. Belajar bareng lebih seru!", purposes: ["Lomba & kompetisi", "Projek kolaborasi", "Partner belajar"], hobbies: ["Teknologi", "Membaca", "Musik"], skills: ["React", "UI/UX"], goals: ["Python", "Data Science"], stories: demoStories.slice(0, 3), subjects: ["React", "UI/UX", "Algoritma"], color: "bg-secondary text-secondary-foreground" },
  { id: "raka", name: "Raka Pratama", initials: "RP", photo: "/profiles/raka.webp", major: "Sistem Informasi", university: "Universitas Gadjah Mada", birthDate: "2002-09-23", education: "S1", bio: "Suka eksplorasi data dan bikin project kecil. Yuk, saling berbagi insight!", purposes: ["Projek kolaborasi", "Networking", "Persiapan karier"], hobbies: ["Teknologi", "Gaming", "Olahraga"], skills: ["Python", "Data Science"], goals: ["React", "Bisnis"], stories: [demoStories[1], demoStories[0]], subjects: ["Python", "Data Science", "SQL"], color: "bg-primary/10 text-primary" },
  { id: "dinda", name: "Dinda Ayu", initials: "DA", photo: "/profiles/dinda.webp", major: "Desain Komunikasi Visual", university: "Institut Teknologi Bandung", birthDate: "2004-01-08", education: "S1", bio: "Cari teman brainstorming dan eksplorasi desain produk digital.", purposes: ["Lomba & kompetisi", "Berbagi ilmu", "Networking"], hobbies: ["Desain", "Fotografi", "Musik"], skills: ["UI/UX", "Desain Grafis"], goals: ["Public Speaking", "Bisnis"], stories: [demoStories[3], demoStories[1], demoStories[2]], subjects: ["Figma", "UI/UX", "Desain"], color: "bg-accent/15 text-foreground" },
];

// Incoming interests are separate from the profiles the user swipes right on.
export const incomingInterests = students.filter(student => ["nadia", "dinda"].includes(student.id));

export const studyGroups = [
  { title: "Ngoding bareng", subject: "React & Web Development", members: 12, schedule: "Sabtu · 10.00 WIB", initials: "</>", color: "bg-secondary text-secondary-foreground" },
  { title: "Data Study Club", subject: "Python & Data Science", members: 8, schedule: "Minggu · 13.00 WIB", initials: "Py", color: "bg-primary/10 text-primary" },
  { title: "Design & Discuss", subject: "UI/UX & Product Design", members: 15, schedule: "Rabu · 19.00 WIB", initials: "Aa", color: "bg-accent/15 text-foreground" },
];

export const students = [
  { id: "nadia", name: "Nadia Putri", initials: "NP", photo: "/profiles/nadia.webp", major: "Informatika", university: "Universitas Indonesia", bio: "Lagi belajar React dan cari teman diskusi buat persiapan UTS. Belajar bareng lebih seru!", subjects: ["React", "UI/UX", "Algoritma"], color: "bg-secondary text-secondary-foreground" },
  { id: "raka", name: "Raka Pratama", initials: "RP", photo: "/profiles/raka.webp", major: "Sistem Informasi", university: "Universitas Gadjah Mada", bio: "Suka eksplorasi data dan bikin project kecil. Yuk, saling berbagi insight!", subjects: ["Python", "Data Science", "SQL"], color: "bg-primary/10 text-primary" },
  { id: "dinda", name: "Dinda Ayu", initials: "DA", photo: "/profiles/dinda.webp", major: "Desain Komunikasi Visual", university: "Institut Teknologi Bandung", bio: "Cari teman brainstorming dan eksplorasi desain produk digital.", subjects: ["Figma", "UI/UX", "Desain"], color: "bg-accent/15 text-foreground" },
];

// Incoming interests are separate from the profiles the user swipes right on.
export const incomingInterests = students.filter(student => ["nadia", "dinda"].includes(student.id));

export const studyGroups = [
  { title: "Ngoding bareng", subject: "React & Web Development", members: 12, schedule: "Sabtu · 10.00 WIB", initials: "</>", color: "bg-secondary text-secondary-foreground" },
  { title: "Data Study Club", subject: "Python & Data Science", members: 8, schedule: "Minggu · 13.00 WIB", initials: "Py", color: "bg-primary/10 text-primary" },
  { title: "Design & Discuss", subject: "UI/UX & Product Design", members: 15, schedule: "Rabu · 19.00 WIB", initials: "Aa", color: "bg-accent/15 text-foreground" },
];

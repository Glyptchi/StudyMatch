import type { Profile, ProfileStory } from "@/lib/profile-data";

// Names/photos are user-provided; profile details and stories are demo content.
const storyPhotos = {
  robot: { photo: "/stories/robot.jpg", sourceUrl: "https://unsplash.com/photos/a-close-up-of-a-circuit-board-ebuujxV-S7M" },
  team: { photo: "/stories/team.jpg", sourceUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c" },
  coding: { photo: "/stories/coding.webp", sourceUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6" },
  library: { photo: "/stories/library.webp", sourceUrl: "https://images.unsplash.com/photo-1507842217343-583bb7270b66" },
  writing: { photo: "/stories/writing.webp", sourceUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a" },
  presentation: { photo: "/stories/presentation.webp", sourceUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b" },
  design: { photo: "/stories/design.webp", sourceUrl: "https://images.unsplash.com/photo-1558655146-9f40138edfeb" },
};

function story(photo: keyof typeof storyPhotos, title: string, category: ProfileStory["category"], caption: string): ProfileStory {
  return { id: photo, ...storyPhotos[photo], title, category, caption };
}

type DemoStudent = Pick<Profile, "name" | "photo" | "major" | "birthDate" | "education" | "bio" | "purposes" | "hobbies" | "skills" | "goals" | "customTags" | "stories"> & {
  id: string;
  initials: string;
  university: string;
  subjects: string[];
  color: string;
};

export const students: DemoStudent[] = [
  {
    id: "almas", name: "Almas Yafi'", initials: "AY", photo: "/profiles/almas.webp",
    major: "Teknologi Informasi", university: "Universitas Gadjah Mada", birthDate: "2004-04-12", education: "S1",
    bio: "Senang ngulik robotika dan bikin aplikasi kecil. Belajar paling seru kalau langsung dicoba bareng. Lagi cari teman ngoding, diskusi ide, dan ikut lomba sambil saling bantu.",
    purposes: ["Lomba & kompetisi", "Partner belajar", "Belajar akademik"],
    hobbies: ["Programming", "Fotografi", "Gaming"], skills: ["Teknologi", "Fisika"], goals: ["Bisnis", "Public Speaking"],
    subjects: ["Teknologi", "Programming", "Lomba & kompetisi"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("robot", "Dari sensor jadi prototipe", "Karya & minat", "Eksperimen merakit sensor dan mikrokontroler untuk alat sederhana. Bagian paling seru ketika data percobaan akhirnya terbaca dan bisa dipantau lewat dashboard."),
      story("coding", "Aplikasi belajar bareng", "Karya & minat", "Mencoba mengubah ide mencari partner belajar menjadi prototipe web. Mulai dari sketsa, merapikan komponen, sampai mencoba interaksinya di layar HP."),
      story("team", "Akhir pekan buat hackathon", "Pengalaman", "Bareng tim kecil membagi tugas desain, frontend, dan presentasi. Banyak belajar memilih fitur yang paling penting supaya prototipe bisa selesai dan didemokan."),
    ],
  },
  {
    id: "sadhu", name: "Sadhu Surya", initials: "SS", photo: "/profiles/sadhu.webp",
    major: "Teknik Fisika", university: "Universitas Gadjah Mada", birthDate: "2004-09-23", education: "S1",
    bio: "Suka cari sudut tenang di perpustakaan buat memahami konsep sampai tuntas. Terbuka buat diskusi fisika, latihan soal, atau saling mengoreksi cara berpikir. Santai, pertanyaan dasar juga boleh banget.",
    purposes: ["Partner belajar", "Belajar akademik", "Skripsi & riset"],
    hobbies: ["Membaca", "Musik", "Self improvement"], skills: ["Fisika", "Matematika"], goals: ["Public Speaking", "Teknologi"],
    subjects: ["Fisika", "Matematika", "Skripsi & riset"], color: "bg-primary/10 text-primary",
    stories: [
      story("library", "Satu sore, satu bab", "Karya & minat", "Punya rutinitas membaca satu topik di perpustakaan lalu menuliskan ulang konsepnya dengan bahasa sendiri. Lebih gampang ingat kalau bisa menjelaskan tanpa membuka buku."),
      story("presentation", "Berbagi hasil eksperimen", "Pengalaman", "Latihan menjelaskan hasil percobaan lewat grafik dan contoh sederhana. Masukan teman membantu menemukan bagian penjelasan yang masih terlalu rumit."),
      story("team", "Kelompok belajar sebelum ujian", "Pengalaman", "Belajar bergantian menjelaskan soal dan membahas bagian yang belum dipahami. Targetnya semua pulang dengan lebih paham, bukan sekadar membawa jawaban."),
    ],
  },
  {
    id: "kenzo", name: "Yasuhiro Kenzo", initials: "YK", photo: "/profiles/kenzo.webp",
    major: "Teknik Mesin", university: "Universitas Gadjah Mada", birthDate: "2004-01-08", education: "S1",
    bio: "Tertarik pada desain mekanik dan cara ide bisa jadi benda yang benar-benar bekerja. Suka diskusi konsep, bikin prototipe, dan belajar dari percobaan yang gagal. Yuk cari ide lomba bareng!",
    purposes: ["Lomba & kompetisi", "Networking", "Berbagi ilmu"],
    hobbies: ["Desain", "Olahraga", "Musik"], skills: ["Matematika", "Fisika"], goals: ["Teknologi", "Bisnis"],
    subjects: ["Teknologi", "Desain", "Lomba & kompetisi"], color: "bg-accent/15 text-foreground",
    stories: [
      story("design", "Dari sketsa ke rancangan", "Karya & minat", "Mengumpulkan ide bentuk dan mekanisme sebelum membuat rancangan prototipe. Lagi belajar menyeimbangkan fungsi, ukuran, dan kemudahan perakitan."),
      story("robot", "Uji coba mekanisme sederhana", "Pengalaman", "Mencoba beberapa rancangan penggerak bersama teman. Setiap pengujian dicatat supaya perubahan berikutnya punya alasan yang jelas, bukan sekadar menebak."),
      story("presentation", "Presentasi konsep tim", "Pengalaman", "Latihan mengenalkan konsep alat dalam waktu singkat. Menyenangkan ketika pertanyaan peserta justru membuka ide untuk menyederhanakan desainnya."),
    ],
  },
  {
    id: "arya", name: "Aryahari Wicaksana", initials: "AW", photo: "/profiles/arya.webp",
    major: "Ilmu Komputer", university: "Universitas Gadjah Mada", birthDate: "2004-08-19", education: "S1",
    bio: "Suka membaca, membongkar masalah jadi langkah kecil, lalu mencoba solusinya lewat kode. Lagi cari teman diskusi algoritma dan belajar rutin. Bisa mulai dari ngobrol buku atau tugas kuliah dulu.",
    purposes: ["Partner belajar", "Belajar akademik", "Berbagi ilmu"],
    hobbies: ["Membaca", "Programming", "Menulis"], skills: ["Teknologi", "Matematika"], goals: ["Bahasa Asing", "Public Speaking"],
    subjects: ["Programming", "Membaca", "Partner belajar"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("library", "Buku, catatan, dan ide baru", "Karya & minat", "Sering meluangkan waktu membaca di perpustakaan. Dari satu bab biasanya muncul beberapa pertanyaan yang menarik buat dibahas atau dicoba lewat projek kecil."),
      story("coding", "Latihan algoritma bareng", "Pengalaman", "Mencoba menyelesaikan satu soal lalu membandingkan beberapa pendekatan bersama teman. Fokusnya memahami alasan di balik solusi, bukan mengejar jawaban paling cepat."),
      story("writing", "Catatan belajar yang dibagikan", "Karya & minat", "Merapikan rangkuman materi dan contoh soal supaya bisa dibaca lagi oleh teman. Sekalian melatih diri menjelaskan konsep teknis dengan bahasa yang sederhana."),
    ],
  },
];

// Incoming interests are separate from the profiles the user swipes right on.
export const incomingInterests = students.filter(student => ["almas", "kenzo"].includes(student.id));

import type { Profile, ProfileStory } from "@/lib/profile-data";

// Fictional demo identities. Stock photos are illustrations, not real member data.
const storyPhotos = {
  robot: { photo: "/stories/robot.jpg", sourceUrl: "https://unsplash.com/photos/a-close-up-of-a-circuit-board-ebuujxV-S7M" },
  team: { photo: "/stories/team.jpg", sourceUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c" },
  graduation: { photo: "/stories/graduation.jpg", sourceUrl: "https://unsplash.com/photos/a-woman-in-a-graduation-gown-holding-a-diploma-ZS0Zeej3spE" },
  style: { photo: "/stories/style.jpg", sourceUrl: "https://unsplash.com/photos/man-wearing-orange-jacket-and-white-hat-sitting-on-pavement-QW9FrzPj70U" },
  coding: { photo: "/stories/coding.webp", sourceUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6" },
  library: { photo: "/stories/library.webp", sourceUrl: "https://images.unsplash.com/photo-1507842217343-583bb7270b66" },
  writing: { photo: "/stories/writing.webp", sourceUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a" },
  music: { photo: "/stories/music.webp", sourceUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1" },
  basketball: { photo: "/stories/basketball.webp", sourceUrl: "https://images.unsplash.com/photo-1546519638-68e109498ffc" },
  presentation: { photo: "/stories/presentation.webp", sourceUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b" },
  design: { photo: "/stories/design.webp", sourceUrl: "https://images.unsplash.com/photo-1558655146-9f40138edfeb" },
  heritage: { photo: "/stories/heritage.webp", sourceUrl: "https://images.unsplash.com/photo-1555400038-63f5ba517a47" },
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
    id: "nadia", name: "Nadia Putri", initials: "NP", photo: "/profiles/nadia.webp",
    major: "Informatika", university: "Universitas Indonesia", birthDate: "2003-04-12", education: "S1",
    bio: "Lagi mendalami React sambil menyiapkan UTS. Suka belajar lewat projek kecil dan diskusi santai. Cari partner yang mau saling review kode dan tumbuh bareng.",
    purposes: ["Lomba & kompetisi", "Partner belajar", "Belajar akademik"],
    hobbies: ["Membaca", "Musik"], skills: [], goals: ["Data Science"],
    subjects: ["Algoritma", "Membaca", "Musik"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("coding", "Website pertama dari nol", "Karya & minat", "Bikin website catatan kuliah pakai React. Mulai dari layout berantakan sampai akhirnya bisa dipakai teman sekelas. Sekarang lagi belajar merapikan komponennya."),
      story("team", "Hackathon bareng teman", "Pengalaman", "Akhir pekan diisi brainstorming ide aplikasi belajar. Aku kebagian frontend dan baru sadar betapa pentingnya komunikasi saat kerja dalam tim."),
      story("robot", "Kenalan dengan IoT", "Pengalaman", "Ikut workshop sensor dan mikrokontroler di komunitas kampus. Seru melihat data dari alat sederhana bisa muncul di dashboard buatan sendiri."),
    ],
  },
  {
    id: "raka", name: "Raka Pratama", initials: "RP", photo: "/profiles/raka.webp",
    major: "Sistem Informasi", university: "Universitas Gadjah Mada", birthDate: "2002-09-23", education: "S1",
    bio: "Suka eksplorasi data, bikin dashboard, dan ngobrol soal ide projek. Lagi nyicil riset tugas akhir. Kalau kamu butuh teman belajar Python atau SQL, ayo kenalan!",
    purposes: ["Networking", "Skripsi & riset"],
    hobbies: ["Gaming", "Olahraga", "Self improvement"], skills: ["Data Science"], goals: ["Bisnis"],
    subjects: ["Data Science", "SQL", "Olahraga"], color: "bg-primary/10 text-primary",
    stories: [
      story("coding", "Dari data jadi cerita", "Karya & minat", "Latihan mengolah data terbuka menjadi dashboard sederhana. Tantangan terbesarnya justru membersihkan data dan memilih grafik yang gampang dipahami."),
      story("presentation", "Berani presentasi hasil riset", "Pengalaman", "Pertama kali menjelaskan temuan analisis di forum diskusi mahasiswa. Deg-degan, tapi pertanyaan dari peserta membantu memperbaiki arah risetku."),
      story("team", "Study group setiap pekan", "Pengalaman", "Punya kebiasaan diskusi satu topik baru setiap minggu. Kadang SQL, kadang persiapan karier. Semua boleh bertanya, termasuk hal yang paling dasar."),
    ],
  },
  {
    id: "dinda", name: "Dinda Ayu", initials: "DA", photo: "/profiles/dinda.webp",
    major: "Desain Komunikasi Visual", university: "Institut Teknologi Bandung", birthDate: "2004-01-08", education: "S1",
    bio: "Cari teman brainstorming dan eksplorasi desain produk digital. Suka menulis, fotografi, dan mencari inspirasi dari sejarah seni. Paling senang kalau bisa saling kasih masukan karya.",
    purposes: ["Lomba & kompetisi", "Berbagi ilmu", "Networking"],
    hobbies: ["Desain", "Fotografi", "Musik", "Menulis", "Sejarah"], skills: ["Desain Grafis"], goals: ["Public Speaking", "Bisnis"],
    subjects: ["Figma", "Desain"], color: "bg-accent/15 text-foreground",
    stories: [
      story("design", "Eksperimen warna dan layout", "Karya & minat", "Mengumpulkan latihan poster dan identitas visual dalam satu moodboard. Lagi belajar membuat desain yang bukan cuma menarik, tapi juga mudah dibaca."),
      story("style", "Inspirasi dari streetwear", "Karya & minat", "Warna, siluet, dan tekstur pakaian sering jadi bahan eksplorasi visualku. Kadang ide tugas desain justru muncul saat mengamati hal kecil di jalan."),
      story("team", "Workshop desain bareng", "Pengalaman", "Diskusi ide antarmuka dengan teman lintas jurusan. Kami saling mencoba prototipe dan mencatat bagian yang membingungkan sebelum memperbaiki desainnya."),
    ],
  },
  {
    id: "alya", name: "Alya Rahma", initials: "AR", photo: "/profiles/alya.webp",
    major: "Psikologi", university: "Universitas Padjadjaran", birthDate: "2003-08-19", education: "S1",
    bio: "Lagi belajar tentang kebiasaan dan motivasi belajar. Aku tipe yang suka bikin rangkuman warna-warni lalu menjelaskannya lagi. Cari partner diskusi akademik dan teman saling menyemangati.",
    purposes: ["Partner belajar", "Belajar akademik", "Berbagi ilmu"],
    hobbies: ["Membaca", "Menulis", "Self improvement"], skills: ["Menulis", "Public Speaking"], goals: ["Data Science", "Bahasa Inggris"],
    subjects: ["Psikologi", "Menulis", "Self improvement"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("library", "Sudut favorit buat baca", "Karya & minat", "Biasanya menyisihkan satu sore untuk membaca jurnal atau buku psikologi. Setelahnya aku menulis tiga hal baru yang ingin dibahas dengan teman."),
      story("writing", "Jurnal kebiasaan belajar", "Karya & minat", "Mencoba mencatat pola belajar selama sebulan: kapan fokus, kapan gampang terdistraksi, dan metode yang paling cocok. Pelan-pelan mulai menemukan ritme sendiri."),
      story("presentation", "Jadi fasilitator diskusi", "Pengalaman", "Belajar memandu obrolan kecil tentang cara mengelola waktu. Yang paling berkesan adalah mendengar setiap orang punya tantangan dan cara belajar yang berbeda."),
    ],
  },
  {
    id: "bima", name: "Bima Aditya", initials: "BA", photo: "/profiles/bima.webp",
    major: "Teknik Elektro", university: "Institut Teknologi Sepuluh Nopember", birthDate: "2002-11-06", education: "S1",
    bio: "Senang utak-atik rangkaian dan belajar lewat eksperimen. Lagi menyiapkan ide robot sederhana untuk lomba kampus. Di luar lab biasanya main basket. Yuk, bikin projek yang bisa benar-benar jalan!",
    purposes: ["Lomba & kompetisi", "Partner belajar"],
    hobbies: ["Olahraga", "Gaming"], skills: ["Matematika", "Elektronika"], goals: [],
    customTags: [{ field: "skills", label: "Elektronika" }],
    subjects: ["Robotika", "IoT", "Matematika"], color: "bg-primary/10 text-primary",
    stories: [
      story("robot", "Prototipe robot pertama", "Karya & minat", "Merakit rangkaian sensor untuk robot pengikut garis. Berkali-kali gagal membaca jalur, tapi justru dari situ belajar debugging hardware dan software sekaligus."),
      story("team", "Persiapan lomba robotika", "Pengalaman", "Membagi tugas mekanik, kontrol, dan dokumentasi dengan tim kecil. Saat ini fokusnya menguji prototipe dan mencatat hasil percobaan setiap pekan."),
      story("basketball", "Selingan setelah praktikum", "Karya & minat", "Main basket sore jadi cara paling ampuh untuk istirahat dari rangkaian dan laporan. Selalu terbuka buat teman main baru, santai saja, bukan seleksi tim!"),
    ],
  },
  {
    id: "citra", name: "Citra Anindya", initials: "CA", photo: "/profiles/citra.webp",
    major: "Sastra Indonesia", university: "Universitas Airlangga", birthDate: "2004-02-17", education: "S1",
    bio: "Suka cerita pendek, sejarah, dan obrolan panjang setelah baca buku. Lagi mencoba rutin menulis esai. Cari teman bertukar bacaan, saling mengedit tulisan, atau riset kecil bareng.",
    purposes: ["Partner belajar", "Skripsi & riset", "Berbagi ilmu"],
    hobbies: ["Menulis", "Membaca", "Sejarah", "Traveling"], skills: ["Menulis", "Bahasa Inggris"], goals: ["Public Speaking", "Desain Grafis"],
    subjects: ["Menulis", "Sejarah", "Sastra"], color: "bg-accent/15 text-foreground",
    stories: [
      story("writing", "Satu cerita setiap minggu", "Karya & minat", "Sedang menantang diri menulis cerita pendek secara rutin. Tidak semuanya selesai dengan rapi, tapi setiap draf jadi kesempatan untuk mencoba sudut pandang baru."),
      story("library", "Berburu referensi esai", "Pengalaman", "Menghabiskan sore mencari buku dan mencocokkan sumber untuk esai sastra. Rasanya menyenangkan ketika satu kutipan membuka pertanyaan baru untuk ditelusuri."),
      story("heritage", "Catatan perjalanan budaya", "Karya & minat", "Suka mencatat lanskap, kebiasaan, dan cerita di balik tempat yang dikunjungi. Catatan kecil ini sering berubah menjadi bahan tulisan tentang budaya dan sejarah."),
    ],
  },
  {
    id: "dimas", name: "Dimas Mahendra", initials: "DM", photo: "/profiles/dimas.webp",
    major: "Manajemen", university: "Universitas Diponegoro", birthDate: "2002-06-28", education: "S1",
    bio: "Tertarik membangun bisnis kecil yang punya manfaat. Lagi belajar menyusun pitch dan membaca kebutuhan pengguna. Cari partner lomba bisnis, diskusi ide, atau latihan presentasi bareng.",
    purposes: ["Lomba & kompetisi", "Networking"],
    hobbies: ["Olahraga", "Self improvement"], skills: ["Bisnis", "Public Speaking"], goals: ["Data Science", "Desain Grafis"],
    subjects: ["Bisnis", "Pitching", "Networking"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("presentation", "Latihan pitch ide bisnis", "Pengalaman", "Mencoba menjelaskan masalah, solusi, dan model bisnis dalam tiga menit. Masukan dari teman membantu membuat presentasi jauh lebih singkat dan jelas."),
      story("team", "Dari obrolan jadi projek", "Karya & minat", "Bareng teman lintas jurusan menyusun ide layanan untuk mahasiswa. Kami belajar membagi peran, mewawancarai calon pengguna, dan menguji asumsi sebelum membuat produk."),
      story("writing", "Catatan ide setiap hari", "Karya & minat", "Punya kebiasaan menuliskan satu masalah sehari-hari dan kemungkinan solusinya. Sebagian besar cuma coretan, tetapi ada beberapa yang ingin dicoba jadi projek kecil."),
    ],
  },
  {
    id: "farah", name: "Farah Nabila", initials: "FN", photo: "/profiles/farah.webp",
    major: "Ilmu Komunikasi", university: "Universitas Indonesia", birthDate: "2000-10-03", education: "S2",
    bio: "Mahasiswa S2 yang sedang mendalami komunikasi digital dan komunitas online. Cari teman diskusi jurnal, riset kualitatif, atau latihan presentasi. Di sela membaca, biasanya dengar musik.",
    purposes: ["Skripsi & riset", "Belajar akademik", "Networking", "Berbagi ilmu"],
    hobbies: ["Membaca", "Musik", "Fotografi"], skills: ["Public Speaking", "Menulis", "Bahasa Inggris"], goals: ["Data Science"],
    subjects: ["Riset", "Komunikasi", "Public Speaking"], color: "bg-primary/10 text-primary",
    stories: [
      story("library", "Maraton membaca jurnal", "Pengalaman", "Mengumpulkan bacaan untuk memetakan tema penelitian komunitas digital. Lebih mudah memahami argumennya setelah membuat ringkasan dan mendiskusikannya bersama teman."),
      story("presentation", "Berbagi temuan awal", "Pengalaman", "Mencoba mempresentasikan gagasan penelitian dalam forum kecil. Pertanyaan sederhana dari peserta membantu menyadari bagian yang masih perlu dijelaskan lebih baik."),
      story("graduation", "Satu tahap, lalu mulai lagi", "Prestasi", "Selesai menempuh satu tahap pendidikan dan sekarang kembali belajar dari awal di jenjang berikutnya. Senang bisa bertemu orang dengan sudut pandang yang berbeda."),
    ],
  },
  {
    id: "kevin", name: "Kevin Wijaya", initials: "KW", photo: "/profiles/kevin.webp",
    major: "Ilmu Komputer", university: "Universitas Bina Nusantara", birthDate: "2003-12-14", education: "S1",
    bio: "Frontend enthusiast yang suka mengubah ide jadi aplikasi kecil. Lagi belajar menghubungkan antarmuka dengan data. Cari teman ngoding, review portofolio, atau ikut hackathon bareng.",
    purposes: ["Lomba & kompetisi"],
    hobbies: ["Desain", "Gaming"], skills: [], goals: ["Data Science", "Bisnis"],
    subjects: ["Programming", "Desain", "Gaming"], color: "bg-accent/15 text-foreground",
    stories: [
      story("coding", "Ngoding aplikasi produktivitas", "Karya & minat", "Lagi membuat aplikasi pengatur tugas untuk kebutuhan sendiri. Mulai dari daftar tugas sederhana, kemudian mencoba menambahkan filter dan penyimpanan data."),
      story("design", "Dari wireframe ke komponen", "Karya & minat", "Belajar menerjemahkan sketsa antarmuka menjadi komponen React yang konsisten. Bagian favoritku adalah mencoba interaksi kecil supaya aplikasi terasa lebih nyaman."),
      story("team", "Akhir pekan buat hackathon", "Pengalaman", "Berkolaborasi dengan teman desain dan backend untuk membuat prototipe. Belajar memilih fitur yang benar-benar perlu agar idenya bisa selesai dan didemokan."),
    ],
  },
  {
    id: "salsa", name: "Salsa Prameswari", initials: "SP", photo: "/profiles/salsa.webp",
    major: "Pendidikan Musik", university: "Universitas Negeri Yogyakarta", birthDate: "2004-07-21", education: "S1",
    bio: "Suka musik akustik, kolaborasi kreatif, dan belajar hal baru pelan-pelan. Lagi menyusun ide materi belajar musik untuk pemula. Cari teman latihan, bikin karya, atau diskusi pendidikan.",
    purposes: ["Partner belajar", "Berbagi ilmu"],
    hobbies: ["Musik", "Fotografi", "Olahraga"], skills: ["Public Speaking", "Bahasa Inggris"], goals: ["Menulis", "Bisnis", "Gitar akustik"],
    customTags: [{ field: "goals", label: "Gitar akustik" }],
    subjects: ["Musik", "Gitar", "Kolaborasi"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("music", "Belajar satu lagu baru", "Karya & minat", "Menjaga kebiasaan latihan gitar sedikit setiap hari. Lagi mencoba membuat aransemen akustik sederhana yang bisa dimainkan bersama teman yang baru mulai belajar."),
      story("team", "Ide kelas musik pemula", "Pengalaman", "Diskusi dengan teman tentang materi musik yang mudah dipahami. Kami mencoba memulai dari ritme dan mendengar, sebelum masuk ke istilah yang lebih teknis."),
      story("basketball", "Rehat dari ruang latihan", "Karya & minat", "Sesekali ikut olahraga sore untuk menyegarkan kepala setelah latihan. Buatku, belajar dan berkarya terasa lebih enak kalau ada waktu bergerak dan ngobrol santai."),
    ],
  },
];

// Incoming interests are separate from the profiles the user swipes right on.
export const incomingInterests = students.filter(student => ["nadia", "dinda"].includes(student.id));

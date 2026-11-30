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
    major: "Information Technology", university: "Universitas Gadjah Mada", birthDate: "2004-04-12", education: "S1",
    bio: "I enjoy tinkering with robotics and building small apps. Learning is more fun when we try things together. Looking for coding buddies, people to exchange ideas with, and teammates for competitions.",
    purposes: ["Lomba & kompetisi", "Partner belajar", "Belajar akademik"],
    hobbies: ["Programming", "Fotografi", "Gaming"], skills: ["Teknologi", "Fisika"], goals: ["Bisnis", "Public Speaking"],
    subjects: ["Teknologi", "Programming", "Lomba & kompetisi"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("robot", "From sensors to a prototype", "Karya & minat", "Experimenting with sensors and microcontrollers to build a simple device. The best part was finally seeing the readings come through on a dashboard."),
      story("coding", "An app for learning together", "Karya & minat", "Turning a study partner idea into a web prototype, from early sketches and reusable components to testing interactions on a phone."),
      story("team", "A weekend hackathon", "Pengalaman", "Our small team split up design, frontend, and presentation tasks. I learned how to choose the essential features so we could finish a working demo."),
    ],
  },
  {
    id: "sadhu", name: "Sadhu Surya", initials: "SS", photo: "/profiles/sadhu.webp",
    major: "Engineering Physics", university: "Universitas Gadjah Mada", birthDate: "2004-09-23", education: "S1",
    bio: "Usually looking for a quiet library corner to really understand a concept. Happy to discuss physics, work through problems, or challenge each other's thinking. Basic questions are always welcome.",
    purposes: ["Partner belajar", "Belajar akademik", "Skripsi & riset"],
    hobbies: ["Membaca", "Musik", "Self improvement"], skills: ["Fisika", "Matematika"], goals: ["Public Speaking", "Teknologi"],
    subjects: ["Fisika", "Matematika", "Skripsi & riset"], color: "bg-primary/10 text-primary",
    stories: [
      story("library", "One afternoon, one chapter", "Karya & minat", "My routine is to read about a topic in the library, then rewrite the ideas in my own words. Things stick better when I can explain them without opening the book."),
      story("presentation", "Sharing experiment results", "Pengalaman", "Practicing how to explain experiment results with charts and simple examples. Feedback from friends helped me spot the parts that were still too complicated."),
      story("team", "An exam study group", "Pengalaman", "We take turns explaining problems and discussing what we don't understand yet. The goal is for everyone to leave with a clearer understanding, not just a set of answers."),
    ],
  },
  {
    id: "kenzo", name: "Yasuhiro Kenzo", initials: "YK", photo: "/profiles/kenzo.webp",
    major: "Mechanical Engineering", university: "Universitas Gadjah Mada", birthDate: "2004-01-08", education: "S1",
    bio: "Interested in mechanical design and turning ideas into things that work. I enjoy discussing concepts, building prototypes, and learning from failed experiments. Let's brainstorm a competition idea!",
    purposes: ["Lomba & kompetisi", "Networking", "Berbagi ilmu"],
    hobbies: ["Desain", "Olahraga", "Musik"], skills: ["Matematika", "Fisika"], goals: ["Teknologi", "Bisnis"],
    subjects: ["Teknologi", "Desain", "Lomba & kompetisi"], color: "bg-accent/15 text-foreground",
    stories: [
      story("design", "From sketch to design", "Karya & minat", "Exploring shapes and mechanisms before designing a prototype. I'm learning to balance function, size, and ease of assembly."),
      story("robot", "Testing a simple mechanism", "Pengalaman", "Testing different drive mechanisms with friends. We document each trial so the next change is based on evidence rather than guesswork."),
      story("presentation", "Presenting our team's concept", "Pengalaman", "Practicing a short introduction to our device concept. Questions from the audience sparked new ways to simplify the design."),
    ],
  },
  {
    id: "arya", name: "Aryahari Wicaksana", initials: "AW", photo: "/profiles/arya.webp",
    major: "Computer Science", university: "Universitas Gadjah Mada", birthDate: "2004-08-19", education: "S1",
    bio: "I like reading, breaking problems into small steps, and testing solutions through code. Looking for someone to discuss algorithms with and build a regular study habit. We can start with books or coursework.",
    purposes: ["Partner belajar", "Belajar akademik", "Berbagi ilmu"],
    hobbies: ["Membaca", "Programming", "Menulis"], skills: ["Teknologi", "Matematika"], goals: ["Bahasa Asing", "Public Speaking"],
    subjects: ["Programming", "Membaca", "Partner belajar"], color: "bg-secondary text-secondary-foreground",
    stories: [
      story("library", "Books, notes, and new ideas", "Karya & minat", "I often make time to read in the library. A single chapter usually leads to questions worth discussing or exploring through a small project."),
      story("coding", "Practicing algorithms together", "Pengalaman", "Solving a problem, then comparing approaches with friends. We focus on understanding why a solution works rather than finding the quickest answer."),
      story("writing", "Study notes to share", "Karya & minat", "Organizing summaries and worked examples so friends can use them too. It's also good practice for explaining technical ideas in plain language."),
    ],
  },
];

// Incoming interests are separate from the profiles the user swipes right on.
export const incomingInterests = students.filter(student => ["almas", "kenzo"].includes(student.id));

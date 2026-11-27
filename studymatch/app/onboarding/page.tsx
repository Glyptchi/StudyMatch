"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Check, ChevronDown, GraduationCap, Heart, Sparkles, UserRound } from "lucide-react";
import { saveProfileName } from "@/lib/browser-store";

const interests = ["Teknologi", "Desain", "Musik", "Film", "Membaca", "Gaming", "Olahraga", "Fotografi", "Menulis", "Bisnis", "Bahasa", "Traveling"];
const subjects = ["React", "Python", "UI/UX", "Matematika", "Bahasa Inggris", "Public Speaking", "Menulis", "Data Science", "Bisnis", "Desain Grafis"];
const educationLevels = ["SMP / sederajat", "SMA / SMK / sederajat", "Diploma", "S1", "S2", "S3", "Belajar mandiri"];
const steps = [
  { label: "Data diri", title: "Kenalan dulu, yuk!", description: "Mulai dari hal sederhana. Kamu ingin dipanggil siapa?", icon: UserRound },
  { label: "Pendidikan", title: "Lagi belajar di mana?", description: "Ceritakan sedikit tentang perjalanan pendidikanmu.", icon: GraduationCap },
  { label: "Hobi & minat", title: "Apa yang kamu suka?", description: "Teman belajar juga bisa berawal dari hobi yang sama.", icon: Heart },
  { label: "Kemampuan", title: "Kamu jago apa?", description: "Nggak harus ahli. Pilih hal yang sudah cukup kamu pahami.", icon: Sparkles },
  { label: "Tujuan belajar", title: "Mau belajar apa?", description: "Pilih hal yang ingin kamu pelajari bareng teman barumu.", icon: BookOpen },
];
const inputClass = "min-h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

function Choices({ label, name, options, selected, onChange }: {
  label: string;
  name: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <p className="mb-5 text-sm text-muted-foreground">Pilih beberapa yang cocok denganmu. Boleh dilewati.</p>
      <div className="flex flex-wrap gap-2.5">
        {options.map(option => {
          const checked = selected.includes(option);
          return (
            <label key={option} className="cursor-pointer">
              <input type="checkbox" name={name} value={option} checked={checked}
                onChange={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}
                className="peer sr-only" />
              <span className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-input px-4 py-3 text-sm font-medium text-foreground/80 transition-colors peer-checked:border-primary peer-checked:bg-secondary peer-checked:text-secondary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary/50">
                {checked && <Check size={15} aria-hidden="true" />}{option}
              </span>
            </label>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-6 text-sm font-medium text-primary">{selected.length} dipilih</p>
    </fieldset>
  );
}

function getAge(birthDate: string, today: string) {
  if (!birthDate || !today || birthDate > today) return null;
  const [year, month, day] = birthDate.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);
  const beforeBirthday = currentMonth < month || (currentMonth === month && currentDay < day);
  return currentYear - year - (beforeBirthday ? 1 : 0);
}

export default function OnboardingPage() {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [today, setToday] = useState("");
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [education, setEducation] = useState("");
  const [school, setSchool] = useState("");
  const [major, setMajor] = useState("");
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [error, setError] = useState("");
  const current = steps[step];
  const Icon = current.icon;
  const age = getAge(birthDate, today);

  useEffect(() => {
    const date = new Date();
    setToday(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`);
  }, []);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0 && !name.trim()) {
      setError("Isi nama panggilanmu dulu, ya.");
      return;
    }
    if (step === 0 && (age === null || age < 0)) {
      setError("Isi tanggal lahir yang valid dan tidak melebihi hari ini.");
      return;
    }
    setError("");
    if (step === steps.length - 1) {
      if (!saveProfileName(name)) {
        setError("Nama belum bisa disimpan di browser. Coba lagi, ya.");
        return;
      }
      router.push("/swipe");
    } else {
      setStep(step + 1);
    }
  }

  return (
    <div className="flex min-h-svh w-full max-w-[390px] flex-col bg-card sm:my-6 sm:min-h-[844px] sm:rounded-3xl sm:shadow-sm">
      <header className="px-6 pb-6 pt-7">
        <p className="text-xl font-bold tracking-tight text-primary">StudyMatch<span className="text-accent">.</span></p>
        <div className="mb-3 mt-7 flex items-center justify-between text-sm">
          <p className="font-medium text-foreground/80">{current.label}</p>
          <p className="text-muted-foreground">{step + 1} dari {steps.length}</p>
        </div>
        <div role="progressbar" aria-label="Progres melengkapi profil" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-valuetext={`Langkah ${step + 1} dari ${steps.length}: ${current.label}`} className="flex gap-1.5">
          {steps.map((item, index) => <span key={item.label} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`} />)}
        </div>
      </header>

      <form onSubmit={next} className="flex flex-1 flex-col" aria-labelledby="onboarding-title">
        <div className="flex-1 px-6 pb-8 pt-3">
          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-secondary/40 text-primary"><Icon size={27} strokeWidth={1.75} aria-hidden="true" /></div>
          <h1 id="onboarding-title" ref={headingRef} tabIndex={-1} className="text-[1.875rem] font-bold leading-tight tracking-tight text-foreground outline-none">{current.title}</h1>
          <p className="mb-7 mt-3 text-base leading-relaxed text-muted-foreground">{current.description}</p>

          {step === 0 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold">Nama panggilan</label>
                <input id="name" name="name" value={name} onChange={event => { setName(event.target.value); setError(""); }} required maxLength={60} autoComplete="given-name" placeholder="Contoh: Alex" className={inputClass} />
              </div>
              <div>
                <label htmlFor="birth-date" className="mb-2 block text-sm font-semibold">Tanggal lahir</label>
                <input id="birth-date" name="birthDate" type="date" value={birthDate} onChange={event => { setBirthDate(event.target.value); setError(""); }} required min="1900-01-01" max={today || undefined} autoComplete="bday" aria-describedby="age-hint" className={inputClass} />
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-3">
                <p className="text-sm text-muted-foreground">Umur kamu</p>
                <output htmlFor="birth-date" aria-live="polite" className="font-semibold text-foreground">{age === null ? "—" : `${age} tahun`}</output>
              </div>
              <p id="age-hint" className="text-sm leading-relaxed text-muted-foreground">Umur dihitung otomatis dari tanggal lahirmu.</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="education" className="mb-2 block text-sm font-semibold">Jenjang pendidikan</label>
                <div className="relative">
                  <select id="education" name="education" value={education} onChange={event => setEducation(event.target.value)} required className={`${inputClass} appearance-none pr-10`}>
                    <option value="" disabled>Pilih jenjangmu</option>
                    {educationLevels.map(level => <option key={level} value={level}>{level}</option>)}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-4 text-muted-foreground" />
                </div>
              </div>
              <div>
                <label htmlFor="school" className="mb-2 block text-sm font-semibold">Sekolah / kampus <span className="font-normal text-muted-foreground">(opsional)</span></label>
                <input id="school" name="school" value={school} onChange={event => setSchool(event.target.value)} maxLength={120} autoComplete="organization" placeholder="Nama tempat belajarmu" className={inputClass} />
              </div>
              <div>
                <label htmlFor="major" className="mb-2 block text-sm font-semibold">Jurusan <span className="font-normal text-muted-foreground">(opsional)</span></label>
                <input id="major" name="major" value={major} onChange={event => setMajor(event.target.value)} maxLength={100} placeholder="Contoh: Informatika" className={inputClass} />
              </div>
            </div>
          )}

          {step === 2 && <Choices label="Hobi dan minat" name="hobbies" options={interests} selected={hobbies} onChange={setHobbies} />}
          {step === 3 && <Choices label="Ilmu yang dikuasai" name="skills" options={subjects} selected={skills} onChange={setSkills} />}
          {step === 4 && <Choices label="Ilmu yang ingin dipelajari" name="goals" options={subjects} selected={goals} onChange={setGoals} />}
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        <footer className="sticky bottom-0 border-t border-border bg-card px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-b-3xl">
          <div className="flex gap-3">
            {step > 0 && <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="min-h-12 rounded-2xl border border-input px-5 text-sm font-semibold text-foreground/80 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Kembali</button>}
            <button type="submit" className={`min-h-12 flex-1 rounded-2xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${step === steps.length - 1 ? "bg-accent text-accent-foreground hover:bg-accent/85" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>{step === steps.length - 1 ? "Mulai cari teman" : "Lanjut"}</button>
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">{step === steps.length - 1 ? "Namamu akan disimpan di browser ini." : "Sedikit lagi menuju teman belajar barumu."}</p>
        </footer>
      </form>
    </div>
  );
}

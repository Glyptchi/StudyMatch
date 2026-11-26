"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Check, ChevronDown, GraduationCap, Heart, Sparkles, UserRound } from "lucide-react";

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
const inputClass = "min-h-12 w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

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
      <p className="mb-5 text-sm text-slate-500">Pilih beberapa yang cocok denganmu. Boleh dilewati.</p>
      <div className="flex flex-wrap gap-2.5">
        {options.map(option => {
          const checked = selected.includes(option);
          return (
            <label key={option} className="cursor-pointer">
              <input type="checkbox" name={name} value={option} checked={checked}
                onChange={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}
                className="peer sr-only" />
              <span className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition-colors peer-checked:border-indigo-600 peer-checked:bg-indigo-50 peer-checked:text-indigo-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-600 hover:border-indigo-400">
                {checked && <Check size={15} aria-hidden="true" />}{option}
              </span>
            </label>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-6 text-sm font-medium text-indigo-600">{selected.length} dipilih</p>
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
      router.push("/swipe");
    } else {
      setStep(step + 1);
    }
  }

  return (
    <div className="flex min-h-svh w-full max-w-[390px] flex-col bg-white sm:my-6 sm:min-h-[844px] sm:rounded-3xl sm:shadow-sm">
      <header className="px-6 pb-6 pt-7">
        <p className="text-xl font-bold tracking-tight text-indigo-600">StudyMatch<span className="text-rose-400">.</span></p>
        <div className="mb-3 mt-7 flex items-center justify-between text-sm">
          <p className="font-medium text-slate-600">{current.label}</p>
          <p className="text-slate-500">{step + 1} dari {steps.length}</p>
        </div>
        <div role="progressbar" aria-label="Progres melengkapi profil" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-valuetext={`Langkah ${step + 1} dari ${steps.length}: ${current.label}`} className="flex gap-1.5">
          {steps.map((item, index) => <span key={item.label} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-indigo-600" : "bg-slate-100"}`} />)}
        </div>
      </header>

      <form onSubmit={next} className="flex flex-1 flex-col" aria-labelledby="onboarding-title">
        <div className="flex-1 px-6 pb-8 pt-3">
          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon size={27} strokeWidth={1.75} aria-hidden="true" /></div>
          <h1 id="onboarding-title" ref={headingRef} tabIndex={-1} className="text-[1.875rem] font-bold leading-tight tracking-tight text-slate-900 outline-none">{current.title}</h1>
          <p className="mb-7 mt-3 text-base leading-relaxed text-slate-500">{current.description}</p>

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
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <p className="text-sm text-slate-500">Umur kamu</p>
                <output htmlFor="birth-date" aria-live="polite" className="font-semibold text-slate-700">{age === null ? "—" : `${age} tahun`}</output>
              </div>
              <p id="age-hint" className="text-sm leading-relaxed text-slate-500">Umur dihitung otomatis dari tanggal lahirmu.</p>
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
                  <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-4 text-slate-400" />
                </div>
              </div>
              <div>
                <label htmlFor="school" className="mb-2 block text-sm font-semibold">Sekolah / kampus <span className="font-normal text-slate-500">(opsional)</span></label>
                <input id="school" name="school" value={school} onChange={event => setSchool(event.target.value)} maxLength={120} autoComplete="organization" placeholder="Nama tempat belajarmu" className={inputClass} />
              </div>
              <div>
                <label htmlFor="major" className="mb-2 block text-sm font-semibold">Jurusan <span className="font-normal text-slate-500">(opsional)</span></label>
                <input id="major" name="major" value={major} onChange={event => setMajor(event.target.value)} maxLength={100} placeholder="Contoh: Informatika" className={inputClass} />
              </div>
            </div>
          )}

          {step === 2 && <Choices label="Hobi dan minat" name="hobbies" options={interests} selected={hobbies} onChange={setHobbies} />}
          {step === 3 && <Choices label="Ilmu yang dikuasai" name="skills" options={subjects} selected={skills} onChange={setSkills} />}
          {step === 4 && <Choices label="Ilmu yang ingin dipelajari" name="goals" options={subjects} selected={goals} onChange={setGoals} />}
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        <footer className="sticky bottom-0 border-t border-slate-100 bg-white px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-b-3xl">
          <div className="flex gap-3">
            {step > 0 && <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="min-h-12 rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Kembali</button>}
            <button type="submit" className="min-h-12 flex-1 rounded-2xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">{step === steps.length - 1 ? "Mulai cari teman" : "Lanjut"}</button>
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">{step === steps.length - 1 ? "Masih demo. Data belum disimpan." : "Sedikit lagi menuju teman belajar barumu."}</p>
        </footer>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronDown, GraduationCap, Heart, Sparkles, Target, UserRound } from "lucide-react";
import { saveProfile, useProfile } from "@/lib/browser-store";
import { ProfileChoices as Choices } from "@/components/profile-choices";
import { educationLevels, getAge, hobbyOptions as interests, purposeOptions, subjectOptions as subjects, type Profile } from "@/lib/profile-data";

type OnboardingForm = Pick<Profile, "name" | "birthDate" | "education" | "school" | "major" | "purposes" | "hobbies" | "skills" | "goals">;
const initialForm: OnboardingForm = {
  name: "", birthDate: "", education: "", school: "", major: "", purposes: [], hobbies: [], skills: [], goals: [],
};

const steps = [
  { label: "Data diri", title: "Kenalan dulu, yuk!", description: "Mulai dari hal sederhana. Kamu ingin dipanggil siapa?", icon: UserRound },
  { label: "Pendidikan", title: "Lagi belajar di mana?", description: "Ceritakan sedikit tentang perjalanan pendidikanmu.", icon: GraduationCap },
  { label: "Tujuan bergabung", title: "Tujuanmu di sini apa?", description: "Temukan teman yang sejalan dengan tujuanmu di StudyMatch.", icon: Target },
  { label: "Hobi & minat", title: "Apa yang kamu suka?", description: "Teman belajar juga bisa berawal dari hobi yang sama.", icon: Heart },
  { label: "Kemampuan", title: "Kamu jago apa?", description: "Nggak harus ahli. Pilih hal yang sudah cukup kamu pahami.", icon: Sparkles },
  { label: "Minat belajar", title: "Mau belajar apa?", description: "Pilih hal yang ingin kamu pelajari bareng teman barumu.", icon: BookOpen },
];
const inputClass = "min-h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

export default function OnboardingPage() {
  const router = useRouter();
  const { profile } = useProfile();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [today, setToday] = useState("");
  const [form, setForm] = useState<OnboardingForm>(initialForm);
  const [error, setError] = useState("");
  const current = steps[step];
  const Icon = current.icon;
  const age = getAge(form.birthDate, today);

  function updateForm<K extends keyof OnboardingForm>(field: K, value: OnboardingForm[K]) {
    setForm(current => ({ ...current, [field]: value }));
    setError("");
  }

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
    if (step === 0 && !form.name.trim()) {
      setError("Isi nama panggilanmu dulu, ya.");
      return;
    }
    if (step === 0 && (age === null || age < 0)) {
      setError("Isi tanggal lahir yang valid dan tidak melebihi hari ini.");
      return;
    }
    setError("");
    if (step === steps.length - 1) {
      if (!saveProfile({ ...profile, ...form })) {
        setError("Profil belum bisa disimpan di browser. Coba lagi, ya.");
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
                <input id="name" name="name" value={form.name} onChange={event => updateForm("name", event.target.value)} required maxLength={60} autoComplete="given-name" placeholder="Contoh: Alex" className={inputClass} />
              </div>
              <div>
                <label htmlFor="birth-date" className="mb-2 block text-sm font-semibold">Tanggal lahir</label>
                <input id="birth-date" name="birthDate" type="date" value={form.birthDate} onChange={event => updateForm("birthDate", event.target.value)} required min="1900-01-01" max={today || undefined} autoComplete="bday" aria-describedby="age-hint" className={inputClass} />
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
                  <select id="education" name="education" value={form.education} onChange={event => updateForm("education", event.target.value)} required className={`${inputClass} appearance-none pr-10`}>
                    <option value="" disabled>Pilih jenjangmu</option>
                    {educationLevels.map(level => <option key={level} value={level}>{level}</option>)}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-4 text-muted-foreground" />
                </div>
              </div>
              <div>
                <label htmlFor="school" className="mb-2 block text-sm font-semibold">Sekolah / kampus <span className="font-normal text-muted-foreground">(opsional)</span></label>
                <input id="school" name="school" value={form.school} onChange={event => updateForm("school", event.target.value)} maxLength={120} autoComplete="organization" placeholder="Nama tempat belajarmu" className={inputClass} />
              </div>
              <div>
                <label htmlFor="major" className="mb-2 block text-sm font-semibold">Jurusan <span className="font-normal text-muted-foreground">(opsional)</span></label>
                <input id="major" name="major" value={form.major} onChange={event => updateForm("major", event.target.value)} maxLength={100} placeholder="Contoh: Informatika" className={inputClass} />
              </div>
            </div>
          )}

          {step === 2 && <Choices hideLabel label="Tujuan di StudyMatch" name="purposes" options={purposeOptions} selected={form.purposes} onChange={values => updateForm("purposes", values)} />}
          {step === 3 && <Choices hideLabel label="Hobi dan minat" name="hobbies" options={interests} selected={form.hobbies} onChange={values => updateForm("hobbies", values)} />}
          {step === 4 && <Choices hideLabel label="Ilmu yang dikuasai" name="skills" options={subjects} selected={form.skills} onChange={values => updateForm("skills", values)} />}
          {step === 5 && <Choices hideLabel label="Ilmu yang ingin dipelajari" name="goals" options={subjects} selected={form.goals} onChange={values => updateForm("goals", values)} />}
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        <footer className="sticky bottom-0 border-t border-border bg-card px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-b-3xl">
          <div className="flex gap-3">
            {step > 0 && <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="min-h-12 rounded-2xl border border-input px-5 text-sm font-semibold text-foreground/80 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Kembali</button>}
            <button type="submit" className={`min-h-12 flex-1 rounded-2xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${step === steps.length - 1 ? "bg-accent text-accent-foreground hover:bg-accent/85" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>{step === steps.length - 1 ? "Mulai cari teman" : "Lanjut"}</button>
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">{step === steps.length - 1 ? "Profilmu akan disimpan di browser ini." : "Sedikit lagi menuju teman belajar barumu."}</p>
        </footer>
      </form>
    </div>
  );
}

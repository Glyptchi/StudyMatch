"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { StudyMatchLogo } from "@/components/app-header";
import { BookOpen, GraduationCap, Heart, Sparkles, Target, UserRound } from "lucide-react";
import { saveProfile, syncProfileToSupabase, useProfile } from "@/lib/browser-store";
import { EducationFields } from "@/components/education-fields";
import type { EducationValue } from "@/lib/education-options";
import { ProfileChoices as Choices } from "@/components/profile-choices";
import { SubjectChoices } from "@/components/subject-choices";
import { getAge, hobbyOptions as interests, purposeOptions, subjectOptions as subjects, type CustomProfileTag, type CustomSubjectField, type Profile } from "@/lib/profile-data";

type OnboardingForm = Pick<Profile, "name" | "birthDate" | "education" | "school" | "schoolId" | "major" | "majorId" | "purposes" | "hobbies" | "skills" | "goals" | "customTags">;
const initialForm: OnboardingForm = {
  name: "", birthDate: "", education: "", school: "", schoolId: "", major: "", majorId: "", purposes: [], hobbies: [], skills: [], goals: [], customTags: [],
};

const steps = [
  { label: "About you", title: "Let's get to know you!", description: "Let's start simple. What should we call you?", icon: UserRound },
  { label: "Education", title: "Where are you studying?", description: "Tell us a little about your education.", icon: GraduationCap },
  { label: "Your goals", title: "What brings you here?", description: "Find people who share your goals on StudyMatch.", icon: Target },
  { label: "Hobbies & interests", title: "What are you into?", description: "A shared hobby can be the start of a great study partnership.", icon: Heart },
  { label: "Skills", title: "What are you good at?", description: "You don't have to be an expert. Pick subjects you're comfortable with.", icon: Sparkles },
  { label: "Learning interests", title: "What would you like to learn?", description: "Choose what you'd like to learn with your new study partner.", icon: BookOpen },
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

  function updateSubjects(field: CustomSubjectField, values: string[], tags: CustomProfileTag[]) {
    setForm(current => ({ ...current, [field]: values, customTags: [...(current.customTags ?? []).filter(tag => tag.field !== field), ...tags] }));
    setError("");
  }

  useEffect(() => {
    const date = new Date();
    setToday(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`);
  }, []);

  useEffect(() => {
    if (profile.name) setForm(current => current.name ? current : { ...current, name: profile.name });
  }, [profile.name]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0 && !form.name.trim()) {
      setError("Please enter your preferred name.");
      return;
    }
    if (step === 0 && (age === null || age < 0)) {
      setError("Enter a valid date of birth that isn't in the future.");
      return;
    }
    setError("");
    if (step === steps.length - 1) {
      if (!saveProfile({ ...profile, ...form })) {
        setError("Your profile couldn't be saved in this browser. Please try again.");
        return;
      }
      if (await syncProfileToSupabase() === "failed") {
        setError("Your profile is saved on this device, but couldn't sync to Supabase. Apply the profiles SQL setup, then try again.");
        return;
      }
      router.push("/swipe");
    } else {
      setStep(step + 1);
    }
  }

  return (
    <div className="page-slide flex min-h-svh w-full max-w-[390px] flex-col bg-card sm:my-6 sm:min-h-[844px] sm:rounded-3xl sm:shadow-sm">
      <header className="px-6 pb-6 pt-5">
        <StudyMatchLogo />
        <div className="mb-3 mt-7 flex items-center justify-between text-sm">
          <p className="font-medium text-foreground/80">{current.label}</p>
          <p className="text-muted-foreground">{step + 1} of {steps.length}</p>
        </div>
        <div role="progressbar" aria-label="Profile setup progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-valuetext={`Step ${step + 1} of ${steps.length}: ${current.label}`} className="flex gap-1.5">
          {steps.map((item, index) => <span key={item.label} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`} />)}
        </div>
      </header>

      <form onSubmit={next} className="flex flex-1 flex-col" aria-labelledby="onboarding-title">
        <div className="flex-1 px-6 pb-8 pt-3">
          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-secondary/40 text-primary"><Icon size={27} strokeWidth={1.75} aria-hidden="true" /></div>
          <h1 id="onboarding-title" ref={headingRef} tabIndex={-1} className={`text-[1.875rem] font-bold leading-tight tracking-tight text-foreground outline-none ${step === 1 ? "mb-5" : ""}`}>{current.title}</h1>
          {step !== 1 && <p className="mb-7 mt-3 text-base leading-relaxed text-muted-foreground">{current.description}</p>}

          {step === 0 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold">Preferred name</label>
                <input id="name" name="name" value={form.name} onChange={event => updateForm("name", event.target.value)} required maxLength={60} autoComplete="given-name" placeholder="e.g. Alex" className={inputClass} />
              </div>
              <div>
                <label htmlFor="birth-date" className="mb-2 block text-sm font-semibold">Date of birth</label>
                <input id="birth-date" name="birthDate" type="date" value={form.birthDate} onChange={event => updateForm("birthDate", event.target.value)} required min="1900-01-01" max={today || undefined} autoComplete="bday" aria-describedby="age-hint" className={inputClass} />
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-3">
                <p className="text-sm text-muted-foreground">Your age</p>
                <output htmlFor="birth-date" aria-live="polite" className="font-semibold text-foreground">{age === null ? "—" : `${age} years old`}</output>
              </div>
              <p id="age-hint" className="text-sm leading-relaxed text-muted-foreground">Your age is calculated from your date of birth.</p>
            </div>
          )}

          {step === 1 && <EducationFields value={form} requiredLevel levelId="education" onChange={(education: EducationValue) => { setForm(current => ({ ...current, ...education })); setError(""); }} />}

          {step === 2 && <Choices hideLabel label="Goals on StudyMatch" name="purposes" options={purposeOptions} selected={form.purposes} onChange={values => updateForm("purposes", values)} />}
          {step === 3 && <Choices hideLabel label="Hobbies & interests" name="hobbies" options={interests} selected={form.hobbies} onChange={values => updateForm("hobbies", values)} />}
          {step === 4 && <SubjectChoices hideLabel label="Subjects I can help with" name="skills" options={subjects} selected={form.skills} customTags={form.customTags ?? []} onChange={(values, tags) => updateSubjects("skills", values, tags)} />}
          {step === 5 && <SubjectChoices hideLabel label="Subjects I want to learn" name="goals" options={subjects} selected={form.goals} customTags={form.customTags ?? []} onChange={(values, tags) => updateSubjects("goals", values, tags)} />}
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        <footer className="sticky bottom-0 border-t border-border bg-card px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-b-3xl">
          <div className="flex gap-3">
            {step > 0 && <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="min-h-12 rounded-2xl border border-input px-5 text-sm font-semibold text-foreground/80 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Back</button>}
            <button type="submit" className={`min-h-12 flex-1 rounded-2xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${step === steps.length - 1 ? "bg-accent text-accent-foreground hover:bg-accent/85" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>{step === steps.length - 1 ? "Find study partners" : "Continue"}</button>
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">{step === steps.length - 1 ? "Your profile syncs to your account when you're signed in." : "You're one step closer to your next study partner."}</p>
        </footer>
      </form>
    </div>
  );
}

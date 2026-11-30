"use client";

import { profileLabel } from "@/lib/profile-labels";
import { useEffect, useMemo, useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown } from "lucide-react";
import { EDUCATION_CATALOG_VERSION, educationLevels, isUniversityLevel, type EducationOptions, type EducationValue, type ProgramOption, type UniversityOption } from "@/lib/education-options";

const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-input bg-card px-3 py-2 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-muted disabled:text-muted-foreground";

function useOptions<T>(url: string | null, delay = 0) {
  const [result, setResult] = useState<{ url: string; data: EducationOptions<T>; error: string } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Couldn't load the list. Please try again.");
        const data: EducationOptions<T> = await response.json();
        if (!controller.signal.aborted) setResult({ url, data, error: "" });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ url, data: { items: [], total: 0 }, error: error instanceof Error ? error.message : "Couldn't load the list." });
      }
    }, delay);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [url, delay, retry]);
  const current = result?.url === url ? result : null;
  return {
    items: current?.data.items ?? [], total: current?.data.total ?? 0,
    loading: !!url && !current, error: current?.error ?? "",
    retry: () => { setResult(null); setRetry(value => value + 1); },
  };
}

function UniversityField({ value, onChange }: { value: EducationValue; onChange: (value: EducationValue) => void }) {
  const [query, setQuery] = useState("");
  const params = new URLSearchParams({ level: value.education, q: query.trim(), v: EDUCATION_CATALOG_VERSION });
  const universities = useOptions<UniversityOption>(`/api/education/universities?${params}`, 250);
  const selected = useMemo<UniversityOption | null>(() => value.schoolId ? { id: value.schoolId, name: value.school, province: "" } : null, [value.schoolId, value.school]);
  const items = selected && !universities.items.some(item => item.id === selected.id) ? [...universities.items, selected] : universities.items;
  return (
    <div>
      <label htmlFor="school" className="mb-1 block text-sm font-semibold">University</label>
      <Combobox.Root items={items} value={selected} filter={null} itemToStringLabel={item => item.name} isItemEqualToValue={(a, b) => a.id === b.id}
        onInputValueChange={(text, details) => { if (details.reason === "input-change") setQuery(text.slice(0, 100)); }}
        onOpenChangeComplete={open => { if (!open) setQuery(""); }}
        onValueChange={university => {
          setQuery("");
          if ((university?.id ?? "") !== value.schoolId) onChange({ ...value, school: university?.name ?? "", schoolId: university?.id ?? "", major: "", majorId: "" });
        }}>
        <Combobox.InputGroup className="relative">
          <Combobox.Input id="school" placeholder="Search universities…" autoComplete="off" maxLength={200} className={`${inputClass} pr-12`} aria-describedby={!value.schoolId && value.school ? "school-hint" : undefined} />
          <Combobox.Trigger type="button" aria-label="Open university list" className="absolute inset-y-0 right-1 flex w-11 items-center justify-center text-muted-foreground"><ChevronDown size={18} aria-hidden="true" /></Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={6} className="z-[60] w-[var(--anchor-width)] max-w-[calc(100vw-2rem)]">
            <Combobox.Popup className="flex max-h-[var(--available-height)] flex-col overflow-hidden rounded-2xl border border-border bg-card p-1 shadow-lg outline-none">
              {(universities.loading || universities.error) && <Combobox.Status className="shrink-0 px-3 py-2 text-sm text-muted-foreground">{universities.loading ? "Searching…" : universities.error}</Combobox.Status>}
              {universities.error && <button type="button" onClick={universities.retry} className="min-h-11 px-3 text-sm font-semibold text-primary">Try again</button>}
              {!universities.loading && !universities.error && universities.total === 0 && <p className="px-3 py-2 text-sm text-muted-foreground">No universities found.</p>}
              <Combobox.List className="max-h-72 min-h-0 overflow-y-auto overscroll-contain">
                {(item: UniversityOption) => <Combobox.Item key={item.id} value={item} className="flex min-h-10 cursor-default items-center gap-2 rounded-lg px-3 py-2 text-sm leading-5 data-highlighted:bg-secondary/50 data-selected:text-primary"><span className="min-w-0 flex-1 wrap-anywhere">{item.name}</span><Combobox.ItemIndicator><Check size={16} aria-hidden="true" /></Combobox.ItemIndicator></Combobox.Item>}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      {!value.schoolId && value.school && <p id="school-hint" className="mt-1 text-sm text-muted-foreground">Previously: {value.school}. Please select your university again.</p>}
    </div>
  );
}

export function EducationFields({ value, onChange, requiredLevel = false, levelId = "education-level" }: {
  value: EducationValue;
  onChange: (value: EducationValue) => void;
  requiredLevel?: boolean;
  levelId?: string;
}) {
  const university = isUniversityLevel(value.education);
  const programs = useOptions<ProgramOption>(university && value.schoolId ? `/api/education/programs?${new URLSearchParams({ level: value.education, university: value.schoolId, v: EDUCATION_CATALOG_VERSION })}` : null);
  const legacyProgram = value.major && !programs.items.some(item => item.id === value.majorId);
  const names = new Map<string, number>();
  for (const program of programs.items) names.set(program.name, (names.get(program.name) ?? 0) + 1);
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={levelId} className="mb-1 block text-sm font-semibold">Education level</label>
        <div className="relative"><select id={levelId} name="education" value={value.education} required={requiredLevel} onChange={event => onChange({ education: event.target.value, school: "", schoolId: "", major: "", majorId: "" })} className={`${inputClass} appearance-none pr-10`}><option value="" disabled={requiredLevel}>Select education level</option>{educationLevels.map(level => <option key={level} value={level}>{profileLabel(level)}</option>)}</select><ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground" /></div>
      </div>
      {university ? <>
        <UniversityField key={value.education} value={value} onChange={onChange} />
        <div>
          <label htmlFor="major" className="mb-1 block text-sm font-semibold">Study program</label>
          <div className="relative"><select id="major" name="major" value={value.majorId} disabled={!value.schoolId || programs.loading || !!programs.error} onChange={event => {
            const program = programs.items.find(item => item.id === event.target.value);
            onChange({ ...value, major: program?.name ?? "", majorId: program?.id ?? "" });
          }} className={`${inputClass} appearance-none pr-10`}>
            <option value="">{!value.schoolId ? "Select a university first" : programs.loading ? "Loading…" : programs.error ? "List unavailable" : "Select study program"}</option>
            {legacyProgram && value.majorId && <option value={value.majorId} disabled>{value.major} (select again)</option>}
            {programs.items.map(program => <option key={program.id} value={program.id}>{program.name}{(names.get(program.name) ?? 0) > 1 ? ` (${profileLabel(program.level)})` : ""}</option>)}
          </select><ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground" /></div>
          {programs.error ? <p role="alert" className="mt-1 text-sm text-destructive">{programs.error} <button type="button" onClick={programs.retry} className="min-h-11 font-semibold underline">Try again</button></p> : !value.majorId && value.major ? <p className="mt-1 text-sm text-muted-foreground">Previously: {value.major}. Please select your study program again.</p> : value.schoolId && !programs.loading && !programs.items.length ? <p className="mt-1 text-sm text-muted-foreground">No study programs available.</p> : null}
        </div>
      </> : value.education && value.education !== "Belajar mandiri" ? <>
        <div><label htmlFor="school" className="mb-1 block text-sm font-semibold">School</label><input id="school" name="school" value={value.school} maxLength={200} autoComplete="organization" placeholder="School name" onChange={event => onChange({ ...value, school: event.target.value, schoolId: "" })} className={inputClass} /></div>
        <div><label htmlFor="major" className="mb-1 block text-sm font-semibold">Major / specialization</label><input id="major" name="major" value={value.major} maxLength={200} placeholder="Major / specialization" onChange={event => onChange({ ...value, major: event.target.value, majorId: "" })} className={inputClass} /></div>
      </> : null}
    </div>
  );
}

"use client";

import { profileLabel } from "@/lib/profile-labels";
import { useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Plus, X } from "lucide-react";
import { ProfileChoices } from "@/components/profile-choices";
import { subjectKey, validateCustomSubject } from "@/lib/custom-profile-tags";
import { MAX_CUSTOM_SUBJECT_LENGTH, MAX_CUSTOM_SUBJECTS, type CustomProfileTag, type CustomSubjectField } from "@/lib/profile-data";

export function SubjectChoices({ label, name, options, selected, customTags, onChange, hideLabel = false }: {
  label: string;
  name: CustomSubjectField;
  options: string[];
  selected: string[];
  customTags: CustomProfileTag[];
  onChange: (values: string[], tags: CustomProfileTag[]) => void;
  hideLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ label: "", error: "" });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ownTags = customTags.filter(tag => tag.field === name && selected.includes(tag.label));
  const full = ownTags.length >= MAX_CUSTOM_SUBJECTS;
  const inputId = `custom-subject-${name}`;
  const errorId = `${inputId}-error`;

  function add() {
    const checked = validateCustomSubject(draft.label);
    if (!checked.ok) { setDraft(current => ({ ...current, error: checked.error })); return; }
    const key = subjectKey(checked.label);
    if (selected.some(value => subjectKey(value) === key || subjectKey(profileLabel(value)) === key)) { setDraft(current => ({ ...current, error: "This tag is already selected." })); return; }
    const existing = options.find(option => subjectKey(option) === key || subjectKey(profileLabel(option)) === key);
    if (existing) {
      onChange([...selected, existing], ownTags);
      setOpen(false);
      return;
    }
    if (full) { setDraft(current => ({ ...current, error: `Up to ${MAX_CUSTOM_SUBJECTS} custom tags. Remove one to add another.` })); return; }
    onChange([...selected, checked.label], [...ownTags, { field: name, label: checked.label }]);
    setOpen(false);
  }

  return <>
    <ProfileChoices label={label} name={name} options={options} selected={selected} hideLabel={hideLabel} onChange={values => onChange(values, ownTags)}>
      {ownTags.map(tag => <span key={tag.label} className="inline-flex min-h-12 max-w-full items-center gap-1 rounded-2xl border border-primary bg-secondary pl-4 text-sm font-medium text-secondary-foreground"><span className="min-w-0 py-2 wrap-anywhere">{tag.label}</span><button type="button" onClick={() => onChange(selected.filter(value => subjectKey(value) !== subjectKey(tag.label)), ownTags.filter(value => value.label !== tag.label))} aria-label={`Remove tag ${tag.label} from ${name === "skills" ? "skills" : "learning interests"}`} className="flex size-11 shrink-0 items-center justify-center rounded-2xl hover:bg-primary/10"><X size={16} aria-hidden="true" /></button></span>)}
      <button ref={triggerRef} type="button" aria-disabled={full} onClick={() => { if (full) return; setDraft({ label: "", error: "" }); setOpen(true); }} aria-label={`Add a custom subject for ${name === "skills" ? "skills" : "learning interests"}`} aria-haspopup="dialog" aria-expanded={open} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border border-dashed border-primary/60 px-4 py-3 text-sm font-semibold text-primary hover:bg-secondary/30 aria-disabled:opacity-45"><Plus size={17} aria-hidden="true" />Other{full && <span className="text-xs">({ownTags.length}/{MAX_CUSTOM_SUBJECTS})</span>}</button>
    </ProfileChoices>
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup initialFocus={inputRef} finalFocus={triggerRef} className="fixed top-1/2 left-1/2 z-[80] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-3xl bg-card p-5 shadow-xl outline-none transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none">
          <div className="flex items-center justify-between gap-3"><Dialog.Title className="text-xl font-bold">{name === "skills" ? "Add a skill" : "Add a learning interest"}</Dialog.Title><Dialog.Close type="button" aria-label="Close custom subject" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted"><X size={20} aria-hidden="true" /></Dialog.Close></div>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">Up to {MAX_CUSTOM_SUBJECTS} custom tags · {MAX_CUSTOM_SUBJECT_LENGTH} characters per tag</Dialog.Description>
          <div className="mt-5 space-y-4">
            <div><label htmlFor={inputId} className="mb-2 block text-sm font-semibold">Subject name</label><input ref={inputRef} id={inputId} value={draft.label} maxLength={MAX_CUSTOM_SUBJECT_LENGTH} autoComplete="off" placeholder="e.g. Acoustic guitar" aria-invalid={!!draft.error} aria-describedby={draft.error ? errorId : undefined} onChange={event => setDraft(current => ({ ...current, label: event.target.value, error: "" }))} onKeyDown={event => { if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); event.stopPropagation(); add(); } }} className="min-h-12 w-full rounded-2xl border border-input px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></div>
            {draft.error && <p id={errorId} role="alert" className="text-sm text-destructive">{draft.error}</p>}
          </div>
          <div className="mt-6 flex gap-3"><Dialog.Close type="button" className="min-h-12 rounded-2xl border border-input px-5 text-sm font-semibold">Cancel</Dialog.Close><button type="button" onClick={add} className="min-h-12 flex-1 rounded-2xl bg-accent px-4 py-3 font-semibold text-accent-foreground hover:bg-accent/85">Add tag</button></div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </>;
}

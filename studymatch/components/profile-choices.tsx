"use client";

import { Check } from "lucide-react";

export function ProfileChoices({ label, name, options, selected, onChange, hideLabel = false }: {
  label: string;
  name: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  hideLabel?: boolean;
}) {
  return (
    <fieldset id={name}>
      <legend className={hideLabel ? "sr-only" : "mb-2 text-lg font-semibold"}>{label}</legend>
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
      <p aria-live="polite" className="mt-4 text-sm font-medium text-primary">{selected.length} dipilih</p>
    </fieldset>
  );
}

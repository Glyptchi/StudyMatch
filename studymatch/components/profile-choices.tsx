"use client";

import { profileLabel } from "@/lib/profile-labels";
import type { ReactNode } from "react";

export function ProfileChoices({ label, name, options, selected, onChange, hideLabel = false, children }: {
  label: string;
  name: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  hideLabel?: boolean;
  children?: ReactNode;
}) {
  return (
    <fieldset id={name}>
      <legend className={hideLabel ? "sr-only" : "mb-2 text-lg font-semibold"}>{label}</legend>
      <p className="mb-5 text-sm text-muted-foreground">Choose a few that suit you. You can skip this.</p>
      <div className="flex flex-wrap gap-2.5">
        {options.map(option => {
          const checked = selected.includes(option);
          return (
            <label key={option} className="cursor-pointer">
              <input type="checkbox" name={name} value={option} checked={checked}
                onChange={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}
                className="peer sr-only" />
              <span className="inline-flex min-h-12 items-center rounded-2xl border border-input px-4 py-3 text-sm font-medium text-foreground/80 transition-colors peer-checked:border-primary peer-checked:bg-secondary peer-checked:text-secondary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary/50">
                {profileLabel(option)}
              </span>
            </label>
          );
        })}
        {children}
      </div>
      <p aria-live="polite" className="mt-4 text-sm font-medium text-primary">{selected.length} selected</p>
    </fieldset>
  );
}

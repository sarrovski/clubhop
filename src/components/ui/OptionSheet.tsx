"use client";

import { useId } from "react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface OptionSheetProps<T extends string> {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Extra content above the options (e.g. a "Use my location" button). */
  header?: React.ReactNode;
}

/** Bottom sheet with a single-choice radio list. Selecting applies immediately; "Done" closes. */
export function OptionSheet<T extends string>({
  open,
  onClose,
  title,
  description,
  options,
  value,
  onChange,
  header,
}: OptionSheetProps<T>) {
  const name = useId();
  return (
    <BottomSheet open={open} onClose={onClose} title={title} footer={<Button block onClick={onClose}>Done</Button>}>
      {header}
      <fieldset>
        <legend className="sr-only">{title}</legend>
        {description && <p className="mb-2 text-base text-muted">{description}</p>}
        <ul className="divide-y divide-black/10">
          {options.map((opt) => {
            const id = `${name}-${opt.value}`;
            const checked = opt.value === value;
            return (
              <li key={opt.value}>
                <label htmlFor={id} className="flex min-h-14 items-center justify-between gap-4 py-2">
                  <span>
                    <span className={`block text-base ${checked ? "font-semibold" : "font-normal"}`}>{opt.label}</span>
                    {opt.hint && <span className="block text-sm text-muted">{opt.hint}</span>}
                  </span>
                  <input
                    id={id}
                    type="radio"
                    name={name}
                    value={opt.value}
                    checked={checked}
                    onChange={() => onChange(opt.value)}
                    className="h-6 w-6 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-control bg-white transition-[border] duration-150 checked:border-[7px] checked:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  />
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </BottomSheet>
  );
}

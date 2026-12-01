import { Check } from "lucide-react";

interface CheckboxProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Extra accessible context, e.g. the casino name. */
  describedBy?: string;
}

export function Checkbox({ id, label, checked, onChange, describedBy }: CheckboxProps) {
  return (
    <label htmlFor={id} className="inline-flex min-h-tap min-w-tap items-center gap-2 text-base font-medium text-ink">
      <span className="relative inline-flex h-6 w-6">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.checked)}
          className="peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 border-control bg-white transition-colors duration-150 checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
        <Check
          aria-hidden="true"
          strokeWidth={3}
          className="pointer-events-none absolute inset-0.5 h-5 w-5 text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      {label}
    </label>
  );
}

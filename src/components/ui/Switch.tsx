interface SwitchProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Accessible switch built on a native checkbox. */
export function Switch({ id, label, checked, onChange }: SwitchProps) {
  return (
    <label htmlFor={id} className="inline-flex min-h-tap items-center gap-3 text-base text-ink">
      <span>{label}</span>
      <span className="relative inline-flex">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full"
        />
        <span
          aria-hidden="true"
          className={`flex h-7 w-12 items-center rounded-full border-2 p-0.5 transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${
            checked ? "border-ink bg-ink" : "border-control bg-white"
          }`}
        >
          <span
            className={`h-5 w-5 rounded-full transition-transform duration-150 ${
              checked ? "translate-x-5 bg-white" : "translate-x-0 bg-control"
            }`}
          />
        </span>
      </span>
    </label>
  );
}

import type { ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Toggle chip. Selected = black, otherwise light gray surface. */
export function Chip({ selected = false, className = "", children, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex min-h-tap shrink-0 items-center gap-1.5 rounded-full px-4 text-base font-medium whitespace-nowrap transition-colors duration-150 ${
        selected ? "bg-ink text-white" : "bg-white/70 text-ink ring-1 ring-black/5 hover:bg-white"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

import { deskStatus } from "@/lib/hours";
import type { Casino } from "@/lib/types";

/** "● Desk open · closes 2 am" — filled dot when open, hollow when closed. */
export function DeskStatusLine({ casino, className = "" }: { casino: Casino; className?: string }) {
  const status = deskStatus(casino);
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${status.open ? "font-semibold text-ink" : "text-muted"} ${className}`}>
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${status.open ? "bg-ink" : "border-[1.5px] border-muted"}`}
      />
      {status.label}
    </span>
  );
}

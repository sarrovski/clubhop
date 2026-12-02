interface PerksProps {
  perks: string[];
  /** Show only the first perk (cards); the detail sheet shows them all. */
  compact?: boolean;
  className?: string;
}

/** "Also included" box: extras the casino publishes for new members. */
export function Perks({ perks, compact = false, className = "" }: PerksProps) {
  if (perks.length === 0) return null;
  const shown = compact ? perks.slice(0, 1) : perks;
  return (
    <div className={`rounded-input bg-black/5 px-3 py-2 text-base text-ink ${className}`}>
      <p className="font-semibold">Also included</p>
      {shown.length === 1 ? (
        <p>{shown[0]}</p>
      ) : (
        <ul className="mt-0.5 flex flex-col gap-1">
          {shown.map((p) => (
            <li key={p} className="flex gap-2">
              <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-ink" />
              {p}
            </li>
          ))}
        </ul>
      )}
      {compact && perks.length > 1 && <p className="text-sm text-muted">+ {perks.length - 1} more</p>}
    </div>
  );
}

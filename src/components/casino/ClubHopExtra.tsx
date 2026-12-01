interface ClubHopExtraProps {
  extra: string;
  className?: string;
}

/** "Only on ClubHop" bonus tag. Black text on white so it reads on gray cards. */
export function ClubHopExtra({ extra, className = "" }: ClubHopExtraProps) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-1.5 rounded-input bg-black/5 px-3 py-1.5 text-base ${className}`}>
      <span className="font-semibold text-ink">Only on ClubHop</span>
      <span className="text-ink">{extra}</span>
    </span>
  );
}

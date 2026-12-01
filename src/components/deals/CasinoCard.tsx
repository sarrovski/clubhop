import { formatMiles, formatVerified } from "@/lib/format";
import { OFFER_TYPE_LABEL } from "@/lib/data";
import type { Casino } from "@/lib/types";
import { ClubHopExtra } from "../casino/ClubHopExtra";

interface CasinoCardProps {
  casino: Casino;
  miles: number;
  joined: boolean;
  onOpen: (id: string) => void;
}

export function CasinoCard({ casino, miles, joined, onOpen }: CasinoCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(casino.id)}
      className="block w-full rounded-card bg-surface p-4 text-left transition-colors duration-150 hover:bg-surface-strong"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-lg leading-6 font-semibold text-ink">{casino.name}</span>
          <span className="mt-0.5 block text-base text-muted">
            {casino.town} · {formatMiles(miles)}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-medium text-ink">
          {OFFER_TYPE_LABEL[casino.offerType]}
        </span>
      </span>

      {joined ? (
        <span className="mt-4 block">
          <span className="block text-amount font-bold text-muted line-through decoration-2">{casino.offerLabel}</span>
          <span className="mt-1 block text-base font-medium text-ink">Member · sign-up offer used</span>
        </span>
      ) : (
        <span className="mt-4 block">
          <span className="block text-amount font-bold text-money">{casino.offerLabel}</span>
          {casino.extra && <ClubHopExtra extra={casino.extra} className="mt-2" />}
        </span>
      )}

      <span className="mt-3 block text-sm text-muted">{formatVerified(casino.verifiedDaysAgo)}</span>
    </button>
  );
}

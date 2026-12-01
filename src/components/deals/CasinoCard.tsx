import { formatMiles, formatVerified } from "@/lib/format";
import { OFFER_TYPE_LABEL } from "@/lib/data";
import { casinoPhoto } from "@/lib/images";
import type { Casino } from "@/lib/types";
import { ClubHopExtra } from "../casino/ClubHopExtra";
import { Photo } from "../ui/Photo";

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
      className="group flex h-full w-full flex-col overflow-hidden rounded-panel bg-white text-left shadow-card ring-1 ring-black/5 transition-transform duration-150 active:scale-[0.99]"
    >
      <span className="relative block aspect-[2/1] overflow-hidden bg-surface">
        <Photo
          src={casinoPhoto(casino.id)}
          sizes="(max-width: 767px) 92vw, (max-width: 1279px) 46vw, 380px"
          className={`transition-transform duration-200 group-hover:scale-[1.03] ${joined ? "grayscale" : ""}`}
        />
        <span aria-hidden="true" className="scrim-bottom absolute inset-0" />
        <span className="absolute top-3 left-3 flex gap-1.5">
          <span className="glass rounded-full px-3 py-1 text-sm font-semibold text-ink">
            {OFFER_TYPE_LABEL[casino.offerType]}
          </span>
          {joined && <span className="rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">Member</span>}
        </span>
        <span className="glass absolute top-3 right-3 rounded-full px-3 py-1 text-sm font-semibold text-ink tabular-nums">
          {formatMiles(miles)}
        </span>
        <span className="absolute inset-x-4 bottom-3 block text-white">
          <span className="block text-lg leading-6 font-semibold">{casino.name}</span>
          <span className="block text-base text-white/90">{casino.town}</span>
        </span>
      </span>

      <span className="flex flex-1 flex-col p-4">
        {joined ? (
          <>
            <span className="block text-amount font-bold text-muted line-through decoration-2">{casino.offerLabel}</span>
            <span className="mt-1 block text-base font-medium text-ink">Member · sign-up offer used</span>
          </>
        ) : (
          <>
            <span className="block text-amount font-bold text-money">{casino.offerLabel}</span>
            {casino.extra && <ClubHopExtra extra={casino.extra} className="mt-2" />}
          </>
        )}
        <span className="mt-auto block pt-3 text-sm text-muted">{formatVerified(casino.verifiedDaysAgo)}</span>
      </span>
    </button>
  );
}

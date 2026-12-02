"use client";

import { hasOffer, OFFER_TYPE_LABEL } from "@/lib/data";
import { formatChecked, formatMiles } from "@/lib/format";
import { casinoPhoto } from "@/lib/images";
import type { Casino } from "@/lib/types";
import { Perks } from "../casino/Perks";
import { Photo } from "../ui/Photo";
import { SaveButton } from "./SaveButton";

interface CasinoCardProps {
  casino: Casino;
  miles: number;
  joined: boolean;
  onOpen: (id: string) => void;
}

/**
 * Card with a "stretched" main button covering it, so the heart can be its own button
 * (buttons can't be nested).
 */
export function CasinoCard({ casino, miles, joined, onOpen }: CasinoCardProps) {
  const offer = hasOffer(casino);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-panel bg-white shadow-card ring-1 ring-black/5 transition-transform duration-150 has-[>button:active]:scale-[0.99]">
      <button
        type="button"
        onClick={() => onOpen(casino.id)}
        aria-label={`${casino.name}, ${casino.town}. ${joined ? "Member" : casino.offerLabel}`}
        className="absolute inset-0 z-10 rounded-panel focus-visible:outline-offset-[-3px]"
      />

      <div className="relative aspect-[2/1] overflow-hidden bg-surface">
        <Photo
          src={casinoPhoto(casino.id)}
          sizes="(max-width: 767px) 92vw, (max-width: 1279px) 46vw, 380px"
          className={`transition-transform duration-200 group-hover:scale-[1.03] ${joined ? "grayscale" : ""}`}
        />
        <div aria-hidden="true" className="scrim-bottom absolute inset-0" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="glass rounded-full px-3 py-1 text-sm font-semibold text-ink">
            {OFFER_TYPE_LABEL[casino.offerType]}
          </span>
          {joined && <span className="rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">Member</span>}
        </div>
        <div className="absolute inset-x-4 bottom-3 text-white">
          <p className="text-lg leading-6 font-semibold">{casino.name}</p>
          <p className="text-base text-white/90">
            {casino.town} · {formatMiles(miles)}
          </p>
        </div>
      </div>
      {/* Above the stretched button so it stays clickable. */}
      <SaveButton casinoId={casino.id} casinoName={casino.name} className="absolute top-2 right-2 z-20" />

      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm font-medium text-muted">{casino.club}</p>
        {joined ? (
          <p className="mt-0.5 text-base font-medium text-ink">Member · you’ve joined this club</p>
        ) : (
          <>
            <p className={`mt-0.5 font-bold ${offer ? "text-amount text-money" : "text-title text-ink"}`}>
              {casino.offerLabel}
            </p>
            {!offer && <p className="mt-1 text-base text-muted">No sign-up bonus published</p>}
            <Perks perks={casino.perks} compact className="mt-2" />
          </>
        )}
        <p className="mt-auto pt-3 text-sm text-muted">
          {formatChecked(casino.checkedOn)} on the casino’s site · Illustrative photo
        </p>
      </div>
    </article>
  );
}

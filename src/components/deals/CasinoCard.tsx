"use client";

import { Cake } from "lucide-react";
import { birthdayNote } from "@/lib/birthday";
import { OFFER_TYPE_LABEL } from "@/lib/data";
import { formatMiles, formatVerified } from "@/lib/format";
import { casinoPhoto } from "@/lib/images";
import type { Casino } from "@/lib/types";
import { useApp } from "../AppProvider";
import { ClubHopExtra } from "../casino/ClubHopExtra";
import { DeskStatusLine } from "../casino/DeskStatusLine";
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
  const { birthMonth } = useApp();
  const birthday = casino.offerType === "birthday" && !joined ? birthdayNote(birthMonth) : null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-panel bg-white shadow-card ring-1 ring-black/5 transition-transform duration-150 has-[>button:active]:scale-[0.99]">
      <button
        type="button"
        onClick={() => onOpen(casino.id)}
        aria-label={`${casino.name}, ${casino.town}. ${joined ? "Member, sign-up offer used" : casino.offerLabel}`}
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
        {joined ? (
          <>
            <p className="text-amount font-bold text-muted line-through decoration-2">{casino.offerLabel}</p>
            <p className="mt-1 text-base font-medium text-ink">Member · sign-up offer used</p>
          </>
        ) : (
          <>
            <p className="text-amount font-bold text-money">{casino.offerLabel}</p>
            {casino.extra && <ClubHopExtra extra={casino.extra} className="mt-2 self-start" />}
            {birthday && (
              <p className={`mt-2 flex items-start gap-2 text-sm ${birthday.isNow ? "font-semibold text-ink" : "text-muted"}`}>
                <Cake aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {birthday.label}
              </p>
            )}
          </>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3">
          <DeskStatusLine casino={casino} />
          <span className="text-sm text-muted">{formatVerified(casino.verifiedDaysAgo)}</span>
        </div>
      </div>
    </article>
  );
}

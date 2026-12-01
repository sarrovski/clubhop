"use client";

import { Cake, ChevronRight, Clock, Flag, Heart, Info, Navigation, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { birthdayNote } from "@/lib/birthday";
import { formatMiles, formatVerified } from "@/lib/format";
import { haversineMiles } from "@/lib/geo";
import { appleDirectionsUrl, googleDirectionsUrl, isApplePlatform } from "@/lib/links";
import { shareDeal } from "@/lib/share";
import type { Casino } from "@/lib/types";
import { useApp } from "../AppProvider";
import { useToast } from "../Toaster";
import { ClubHopExtra } from "./ClubHopExtra";
import { DeskStatusLine } from "./DeskStatusLine";

interface CasinoInfoProps {
  casino: Casino;
  joined: boolean;
  onReport: () => void;
}

const rowClass = "flex min-h-14 w-full items-center gap-3 text-left text-base font-medium hover:bg-black/5";

export function CasinoInfo({ casino, joined, onReport }: CasinoInfoProps) {
  const { origin, isSaved, toggleSaved, birthMonth } = useApp();
  const toast = useToast();
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(isApplePlatform()), []);
  const miles = haversineMiles(origin.lat, origin.lng, casino.lat, casino.lng);
  const saved = isSaved(casino.id);
  const birthday = casino.offerType === "birthday" && !joined ? birthdayNote(birthMonth) : null;

  const onShare = async () => {
    const result = await shareDeal(casino);
    if (result === "copied") toast("Link copied. Paste it anywhere to share this deal.");
    if (result === "failed") toast("Couldn’t share from this browser.");
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-base text-muted">
          {casino.town} · {formatMiles(miles)} from {origin.isDevice ? "you" : "downtown Reno"}
        </p>
        {joined ? (
          <div className="mt-4 rounded-card bg-black/5 p-4">
            <p className="text-base font-semibold">Member · sign-up offer used</p>
            <p className="mt-1 text-base text-muted">
              You marked this club as joined. Sign-up offers work once per club.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-3 text-display font-bold text-money">{casino.offerLabel}</p>
            <p className="mt-2 text-base text-ink">{casino.description}</p>
            {casino.extra && <ClubHopExtra extra={casino.extra} className="mt-3" />}
            {birthday && (
              <p className={`mt-3 flex items-start gap-2 text-base ${birthday.isNow ? "font-semibold" : "text-muted"}`}>
                <Cake aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                {birthMonth === null ? (
                  <Link href="/clubs" className="underline underline-offset-4">
                    {birthday.label}
                  </Link>
                ) : (
                  birthday.label
                )}
              </p>
            )}
          </>
        )}
      </div>

      <section aria-labelledby="conditions-heading">
        <h3 id="conditions-heading" className="text-lg font-semibold">
          Conditions
        </h3>
        <ul className="mt-2 flex flex-col gap-1.5">
          {casino.conditions.map((c) => (
            <li key={c} className="flex gap-3 text-base">
              <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
              {c}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="desk-heading" className="flex items-start gap-3">
        <Clock aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <h3 id="desk-heading" className="text-base font-semibold">
            Players club desk
          </h3>
          <p className="text-base text-muted">{casino.deskHours} (Pacific time)</p>
          <DeskStatusLine casino={casino} className="mt-1" />
        </div>
      </section>

      {casino.freePlayValue > 0 && (
        <p className="flex gap-3 rounded-card bg-black/5 p-4 text-base text-ink">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          Free play isn’t cash. You play it through, and only winnings are yours.
        </p>
      )}

      <ul className="-mt-2 divide-y divide-black/10 border-y border-black/10">
        <li>
          <a
            href={apple ? appleDirectionsUrl(casino) : googleDirectionsUrl(casino)}
            target="_blank"
            rel="noopener noreferrer"
            className={rowClass}
          >
            <Navigation aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="flex-1">
              Directions
              <span className="sr-only"> (opens {apple ? "Apple Maps" : "Google Maps"})</span>
            </span>
            <span className="text-sm text-muted" aria-hidden="true">
              {apple ? "Apple Maps" : "Google Maps"}
            </span>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
          </a>
        </li>
        <li>
          <button type="button" onClick={() => toggleSaved(casino.id)} aria-pressed={saved} className={rowClass}>
            <Heart aria-hidden="true" className={`h-5 w-5 shrink-0 ${saved ? "fill-ink" : ""}`} />
            <span className="flex-1">{saved ? "Saved" : "Save deal"}</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={onShare} className={rowClass}>
            <Share2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="flex-1">Share deal</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={onReport} className={rowClass}>
            <Flag aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="flex-1">Report wrong deal</span>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
          </button>
        </li>
      </ul>

      <p className="text-sm text-muted">{formatVerified(casino.verifiedDaysAgo)} · Sample data</p>
    </div>
  );
}

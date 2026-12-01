"use client";

import { ChevronRight, Clock, Flag, Info, Navigation } from "lucide-react";
import { useEffect, useState } from "react";
import { HOME_POINT, OFFER_TYPE_LABEL } from "@/lib/data";
import { formatMiles, formatVerified } from "@/lib/format";
import { haversineMiles } from "@/lib/geo";
import { appleDirectionsUrl, googleDirectionsUrl, isApplePlatform } from "@/lib/links";
import type { Casino } from "@/lib/types";
import { ClubHopExtra } from "./ClubHopExtra";

interface CasinoInfoProps {
  casino: Casino;
  joined: boolean;
  onReport: () => void;
}

export function CasinoInfo({ casino, joined, onReport }: CasinoInfoProps) {
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(isApplePlatform()), []);
  const miles = haversineMiles(HOME_POINT.lat, HOME_POINT.lng, casino.lat, casino.lng);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-base text-muted">
          {casino.town} · {formatMiles(miles)} · {OFFER_TYPE_LABEL[casino.offerType]}
        </p>
        {joined ? (
          <div className="mt-4 rounded-card bg-surface p-4">
            <p className="text-base font-semibold">Member · sign-up offer used</p>
            <p className="mt-1 text-base text-muted">
              You marked this club as joined. Sign-up offers work once per club.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-4 text-display font-bold text-money">{casino.offerLabel}</p>
            <p className="mt-2 text-base text-ink">{casino.description}</p>
            {casino.extra && <ClubHopExtra extra={casino.extra} className="mt-3 bg-surface" />}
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
          <p className="text-base text-muted">{casino.deskHours}</p>
        </div>
      </section>

      {casino.freePlayValue > 0 && (
        <p className="flex gap-3 rounded-card bg-surface p-4 text-base text-ink">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          Free play isn’t cash. You play it through, and only winnings are yours.
        </p>
      )}

      <ul className="-mt-2 divide-y divide-line border-y border-line">
        <li>
          <a
            href={apple ? appleDirectionsUrl(casino) : googleDirectionsUrl(casino)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-14 items-center gap-3 text-base font-medium hover:bg-surface"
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
          <button
            type="button"
            onClick={onReport}
            className="flex min-h-14 w-full items-center gap-3 text-left text-base font-medium hover:bg-surface"
          >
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

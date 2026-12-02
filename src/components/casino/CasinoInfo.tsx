"use client";

import { ChevronRight, ExternalLink, Flag, Heart, Info, MapPin, Navigation, Phone, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { hasOffer } from "@/lib/data";
import { formatChecked, formatMiles, siteName } from "@/lib/format";
import { haversineMiles } from "@/lib/geo";
import { appleDirectionsUrl, googleDirectionsUrl, isApplePlatform } from "@/lib/links";
import { shareDeal } from "@/lib/share";
import type { Casino } from "@/lib/types";
import { useApp } from "../AppProvider";
import { useToast } from "../Toaster";
import { Perks } from "./Perks";

interface CasinoInfoProps {
  casino: Casino;
  joined: boolean;
  onReport: () => void;
}

const rowClass = "flex min-h-14 w-full items-center gap-3 text-left text-base font-medium hover:bg-black/5";

export function CasinoInfo({ casino, joined, onReport }: CasinoInfoProps) {
  const { origin, isSaved, toggleSaved } = useApp();
  const toast = useToast();
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(isApplePlatform()), []);
  const miles = haversineMiles(origin.lat, origin.lng, casino.lat, casino.lng);
  const saved = isSaved(casino.id);
  const offer = hasOffer(casino);

  const onShare = async () => {
    const result = await shareDeal(casino);
    if (result === "copied") toast("Link copied. Paste it anywhere to share this club.");
    if (result === "failed") toast("Couldn’t share from this browser.");
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-base text-muted">
          {casino.club} · {casino.town} · {formatMiles(miles)} from {origin.isDevice ? "you" : origin.label}
        </p>
        {joined && (
          <div className="mt-4 rounded-card bg-black/5 p-4">
            <p className="text-base font-semibold">Member · you’ve joined this club</p>
            <p className="mt-1 text-base text-muted">Sign-up offers work once per club.</p>
          </div>
        )}
        <p className={`mt-3 font-bold ${offer ? "text-display text-money" : "text-headline text-ink"}`}>{casino.offerLabel}</p>
        <p className="mt-2 text-base text-ink">{casino.description}</p>
        {casino.offerQuote && (
          <figure className="mt-3 border-l-2 border-ink pl-3">
            <blockquote className="text-base text-ink">“{casino.offerQuote}”</blockquote>
            <figcaption className="mt-1 text-sm text-muted">
              {casino.name}’s website, {formatChecked(casino.checkedOn).replace("Checked ", "checked ")}
            </figcaption>
          </figure>
        )}
        <Perks perks={casino.perks} className="mt-3" />
      </div>

      {casino.conditions.length > 0 && (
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
      )}

      <section aria-labelledby="where-heading" className="flex items-start gap-3">
        <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <h3 id="where-heading" className="text-base font-semibold">
            Where to join
          </h3>
          <p className="text-base text-ink">{casino.howToClaim}</p>
          <p className="text-base text-muted">{casino.address}</p>
          {casino.phone && (
            <p className="text-sm text-muted">Desk hours aren’t published. Call ahead to check.</p>
          )}
        </div>
      </section>

      {casino.offerType === "freeplay" && (
        <p className="flex gap-3 rounded-card bg-black/5 p-4 text-base text-ink">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          Free play isn’t cash. You play it through, and only winnings are yours.
        </p>
      )}

      <ul className="-mt-2 divide-y divide-black/10 border-y border-black/10">
        <li>
          <a href={casino.sourceUrl} target="_blank" rel="noopener noreferrer" className={rowClass}>
            <ExternalLink aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="flex-1">
              See the offer on {siteName(casino.sourceUrl)}
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
          </a>
        </li>
        {casino.phone && (
          <li>
            <a href={`tel:${casino.phone.replace(/[^\d+]/g, "")}`} className={rowClass}>
              <Phone aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className="flex-1">Call {casino.phone}</span>
            </a>
          </li>
        )}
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
            <span className="flex-1">{saved ? "Saved" : "Save"}</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={onShare} className={rowClass}>
            <Share2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="flex-1">Share</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={onReport} className={rowClass}>
            <Flag aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="flex-1">Report a change to this offer</span>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
          </button>
        </li>
      </ul>

      <p className="text-sm text-muted">
        {formatChecked(casino.checkedOn)}. Offers change; confirm at the desk. ClubHop isn’t affiliated with this casino.
        Photo is illustrative.
      </p>
    </div>
  );
}

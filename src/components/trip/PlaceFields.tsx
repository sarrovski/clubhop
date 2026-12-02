"use client";

import { ArrowUpDown } from "lucide-react";
import type { Place } from "@/lib/types";
import { PlaceSearch } from "../ui/PlaceSearch";

interface PlaceFieldsProps {
  from: Place;
  to: Place;
  onChange: (from: Place, to: Place) => void;
}

const sameSpot = (a: Place, b: Place) => Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.lng - b.lng) < 1e-4;

/** From / To fields you can type into (cities, addresses, casinos, current location). */
export function PlaceFields({ from, to, onChange }: PlaceFieldsProps) {
  // Picking the same place for both ends swaps them instead of producing an empty trip.
  const setFrom = (p: Place) => onChange(p, sameSpot(p, to) ? from : to);
  const setTo = (p: Place) => onChange(sameSpot(p, from) ? to : from, p);

  return (
    <div className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <PlaceSearch
          label="From"
          value={from}
          onSelect={setFrom}
          marker={<span aria-hidden="true" className="ml-4 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink" />}
        />
        <PlaceSearch
          label="To"
          value={to}
          onSelect={setTo}
          marker={<span aria-hidden="true" className="ml-4 h-2.5 w-2.5 shrink-0 bg-ink" />}
        />
      </div>
      <button
        type="button"
        onClick={() => onChange(to, from)}
        aria-label="Swap start and destination"
        className="inline-flex h-tap w-tap shrink-0 items-center justify-center rounded-full bg-black/5 text-ink hover:bg-black/10"
      >
        <ArrowUpDown aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
}

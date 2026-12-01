"use client";

import { ArrowUpDown, ChevronDown } from "lucide-react";
import type { Place } from "@/lib/types";

interface PlaceFieldsProps {
  places: Place[];
  fromId: string;
  toId: string;
  onChange: (fromId: string, toId: string) => void;
}

/** From / To pickers over fixed places (no geocoding in the prototype). */
export function PlaceFields({ places, fromId, toId, onChange }: PlaceFieldsProps) {
  // Picking the same place for both ends swaps them instead of producing an empty trip.
  const setFrom = (id: string) => onChange(id, id === toId ? fromId : toId);
  const setTo = (id: string) => onChange(id === fromId ? toId : fromId, id);

  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 flex-col gap-2">
        <PlaceSelect id="trip-from" label="From" places={places} value={fromId} onChange={setFrom} marker="start" />
        <PlaceSelect id="trip-to" label="To" places={places} value={toId} onChange={setTo} marker="end" />
      </div>
      <button
        type="button"
        onClick={() => onChange(toId, fromId)}
        aria-label="Swap start and destination"
        className="inline-flex h-tap w-tap shrink-0 items-center justify-center rounded-full bg-black/5 text-ink hover:bg-black/10"
      >
        <ArrowUpDown aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
}

interface PlaceSelectProps {
  id: string;
  label: string;
  places: Place[];
  value: string;
  onChange: (id: string) => void;
  marker: "start" | "end";
}

function PlaceSelect({ id, label, places, value, onChange, marker }: PlaceSelectProps) {
  return (
    <div className="relative flex h-tap items-center rounded-input bg-black/5 focus-within:bg-white focus-within:outline-2 focus-within:outline-ink">
      <span
        aria-hidden="true"
        className={`ml-4 h-2.5 w-2.5 shrink-0 ${marker === "start" ? "rounded-full border-2 border-ink" : "bg-ink"}`}
      />
      <label htmlFor={id} className="w-12 shrink-0 pl-3 text-sm text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full min-w-0 flex-1 appearance-none bg-transparent pr-10 pl-2 text-base font-medium text-ink outline-none"
      >
        {places.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 h-5 w-5 text-ink" />
    </div>
  );
}

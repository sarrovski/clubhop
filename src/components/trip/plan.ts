import { matchToRoute } from "@/lib/geo";
import type { Casino, LngLat } from "@/lib/types";

export const MAX_DETOUR = 15;
export const MIN_DETOUR = 1;

export interface Stop {
  casino: Casino;
  offRouteMiles: number;
  alongMiles: number;
}

export interface TripPlan {
  stops: Stop[];
  /** Clubs within the detour that the user already joined (skipped). */
  skippedJoined: Stop[];
  /** Clubs outside the detour, shown as gray dots. */
  others: Stop[];
  /** Suggestion to widen the detour, if it would add stops within MAX_DETOUR. */
  widen: { miles: number; added: number } | null;
}

export function planTrip(
  casinos: Casino[],
  line: LngLat[],
  detour: number,
  isJoined: (id: string) => boolean,
): TripPlan {
  const all: Stop[] = casinos.map((casino) => ({ casino, ...matchToRoute([casino.lng, casino.lat], line) }));
  const within = (s: Stop) => s.offRouteMiles <= detour;

  const stops = all.filter((s) => within(s) && !isJoined(s.casino.id)).sort((a, b) => a.alongMiles - b.alongMiles);
  const skippedJoined = all.filter((s) => within(s) && isJoined(s.casino.id));
  const others = all.filter((s) => !within(s));

  const excluded = others.filter((s) => !isJoined(s.casino.id) && s.offRouteMiles <= MAX_DETOUR);
  let widen: TripPlan["widen"] = null;
  if (excluded.length) {
    const nearest = Math.min(...excluded.map((s) => s.offRouteMiles));
    const miles = Math.min(MAX_DETOUR, Math.max(detour + 1, Math.ceil(nearest)));
    widen = { miles, added: excluded.filter((s) => s.offRouteMiles <= miles).length };
  }
  return { stops, skippedJoined, others, widen };
}

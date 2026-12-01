import { matchToRoute } from "@/lib/geo";
import type { Casino, LngLat } from "@/lib/types";

export const MAX_DETOUR = 15;
export const MIN_DETOUR = 1;

/** Rough time at the players club desk, and average speed on a detour off the highway. */
const DESK_MINUTES = 15;
const DETOUR_MPH = 35;

export interface Stop {
  casino: Casino;
  offRouteMiles: number;
  alongMiles: number;
}

export interface TripPlan {
  stops: Stop[];
  /** Clubs within the detour that the user already joined (skipped). */
  skippedJoined: Stop[];
  /** Clubs within the detour that the user removed from this trip. */
  removed: Stop[];
  /** Clubs outside the detour, shown as gray dots. */
  others: Stop[];
  /** Suggestion to widen the detour, if it would add stops within MAX_DETOUR. */
  widen: { miles: number; added: number } | null;
  /** Estimated minutes the stops add (there-and-back detour + time at the desk). */
  addedMinutes: number;
}

/** Minutes a stop adds: drive off the route and back, plus time at the desk. */
export function stopMinutes(s: Stop): number {
  return Math.round(((2 * s.offRouteMiles) / DETOUR_MPH) * 60 + DESK_MINUTES);
}

export function planTrip(
  casinos: Casino[],
  line: LngLat[],
  detour: number,
  isJoined: (id: string) => boolean,
  removedIds: ReadonlySet<string> = new Set(),
): TripPlan {
  const all: Stop[] = casinos.map((casino) => ({ casino, ...matchToRoute([casino.lng, casino.lat], line) }));
  const within = (s: Stop) => s.offRouteMiles <= detour;
  const byRoute = (a: Stop, b: Stop) => a.alongMiles - b.alongMiles;

  const candidates = all.filter((s) => within(s) && !isJoined(s.casino.id));
  const stops = candidates.filter((s) => !removedIds.has(s.casino.id)).sort(byRoute);
  const removed = candidates.filter((s) => removedIds.has(s.casino.id)).sort(byRoute);
  const skippedJoined = all.filter((s) => within(s) && isJoined(s.casino.id));
  const others = all.filter((s) => !within(s));

  const excluded = others.filter((s) => !isJoined(s.casino.id) && s.offRouteMiles <= MAX_DETOUR);
  let widen: TripPlan["widen"] = null;
  if (excluded.length) {
    const nearest = Math.min(...excluded.map((s) => s.offRouteMiles));
    const miles = Math.min(MAX_DETOUR, Math.max(detour + 1, Math.ceil(nearest)));
    widen = { miles, added: excluded.filter((s) => s.offRouteMiles <= miles).length };
  }
  const addedMinutes = stops.reduce((sum, s) => sum + stopMinutes(s), 0);
  return { stops, skippedJoined, removed, others, widen, addedMinutes };
}

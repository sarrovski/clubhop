import { haversineMiles } from "@/lib/geo";
import { deskStatus } from "@/lib/hours";
import type { Casino, OfferType, Origin } from "@/lib/types";

export type TypeFilter = "all" | OfferType;
export type SortKey = "nearest" | "value" | "verified";

export interface DealFilters {
  query: string;
  type: TypeFilter;
  town: string; // "all" or a town name
  sort: SortKey;
  savedOnly: boolean;
  openNow: boolean;
}

export const DEFAULT_FILTERS: DealFilters = {
  query: "",
  type: "all",
  town: "all",
  sort: "nearest",
  savedOnly: false,
  openNow: false,
};

export interface DealRow {
  casino: Casino;
  miles: number;
}

/** Rough comparable value in dollars, used only for sorting. */
function valueScore(c: Casino): number {
  return c.freePlayValue + c.foodCredit + c.freeDrinks * 5 + c.bonusPoints / 50;
}

/** Search covers names, towns and what the offer is ("drink", "buffet", "points"). */
function matchesQuery(c: Casino, q: string): boolean {
  if (!q) return true;
  const haystack = [c.name, c.town, c.offerLabel, c.extra ?? "", c.description].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function applyFilters(
  casinos: Casino[],
  f: DealFilters,
  origin: Origin,
  saved: ReadonlySet<string>,
  now: Date = new Date(),
): DealRow[] {
  const q = f.query.trim().toLowerCase();
  const rows = casinos
    .filter((c) => f.type === "all" || c.offerType === f.type)
    .filter((c) => f.town === "all" || c.town === f.town)
    .filter((c) => !f.savedOnly || saved.has(c.id))
    .filter((c) => !f.openNow || deskStatus(c, now).open)
    .filter((c) => matchesQuery(c, q))
    .map((casino) => ({ casino, miles: haversineMiles(origin.lat, origin.lng, casino.lat, casino.lng) }));

  const sorters: Record<SortKey, (a: DealRow, b: DealRow) => number> = {
    nearest: (a, b) => a.miles - b.miles,
    value: (a, b) => valueScore(b.casino) - valueScore(a.casino),
    verified: (a, b) => a.casino.verifiedDaysAgo - b.casino.verifiedDaysAgo,
  };
  return rows.sort(sorters[f.sort]);
}

export function hasActiveFilters(f: DealFilters): boolean {
  return f.query.trim() !== "" || f.type !== "all" || f.town !== "all" || f.savedOnly || f.openNow;
}

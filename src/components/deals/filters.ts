import { haversineMiles } from "@/lib/geo";
import type { Casino, OfferType, Origin } from "@/lib/types";

export type TypeFilter = "all" | "offers" | OfferType;
export type SortKey = "recommended" | "nearest" | "offer" | "name";

export interface DealFilters {
  query: string;
  type: TypeFilter;
  town: string; // "all" or a town name
  sort: SortKey;
  savedOnly: boolean;
}

export const DEFAULT_FILTERS: DealFilters = {
  query: "",
  type: "all",
  town: "all",
  sort: "recommended",
  savedOnly: false,
};

export interface DealRow {
  casino: Casino;
  miles: number;
}

/** Search covers names, towns, club names and what the offer is ("entrée", "E-CASH"). */
function matchesQuery(c: Casino, q: string): boolean {
  if (!q) return true;
  const haystack = [c.name, c.town, c.club, c.offerLabel, c.description, ...c.perks].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

function matchesType(c: Casino, type: TypeFilter): boolean {
  if (type === "all") return true;
  if (type === "offers") return c.offerType !== "none";
  return c.offerType === type;
}

export function applyFilters(
  casinos: Casino[],
  f: DealFilters,
  origin: Origin,
  saved: ReadonlySet<string>,
): DealRow[] {
  const q = f.query.trim().toLowerCase();
  const rows = casinos
    .filter((c) => matchesType(c, f.type))
    .filter((c) => f.town === "all" || c.town === f.town)
    .filter((c) => !f.savedOnly || saved.has(c.id))
    .filter((c) => matchesQuery(c, q))
    .map((casino) => ({ casino, miles: haversineMiles(origin.lat, origin.lng, casino.lat, casino.lng) }));

  const sorters: Record<SortKey, (a: DealRow, b: DealRow) => number> = {
    // Clubs with a published offer first, each group nearest first.
    recommended: (a, b) => Number(b.casino.offerType !== "none") - Number(a.casino.offerType !== "none") || a.miles - b.miles,
    nearest: (a, b) => a.miles - b.miles,
    // Clubs with a published offer first, biggest stated amount first; then the rest by distance.
    offer: (a, b) => (b.casino.offerMax ?? -1) - (a.casino.offerMax ?? -1) || a.miles - b.miles,
    name: (a, b) => a.casino.name.localeCompare(b.casino.name),
  };
  return rows.sort(sorters[f.sort]);
}

export function hasActiveFilters(f: DealFilters): boolean {
  return f.query.trim() !== "" || f.type !== "all" || f.town !== "all" || f.savedOnly;
}

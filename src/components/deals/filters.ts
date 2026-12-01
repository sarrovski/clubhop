import { HOME_POINT } from "@/lib/data";
import { haversineMiles } from "@/lib/geo";
import type { Casino, OfferType } from "@/lib/types";

export type TypeFilter = "all" | OfferType;
export type SortKey = "nearest" | "value" | "verified";

export interface DealFilters {
  query: string;
  type: TypeFilter;
  town: string; // "all" or a town name
  sort: SortKey;
}

export const DEFAULT_FILTERS: DealFilters = { query: "", type: "all", town: "all", sort: "nearest" };

export interface DealRow {
  casino: Casino;
  miles: number;
}

/** Rough comparable value in dollars, used only for sorting. */
function valueScore(c: Casino): number {
  return c.freePlayValue + c.foodCredit + c.freeDrinks * 5 + c.bonusPoints / 50;
}

export function applyFilters(casinos: Casino[], f: DealFilters): DealRow[] {
  const q = f.query.trim().toLowerCase();
  const rows = casinos
    .filter((c) => f.type === "all" || c.offerType === f.type)
    .filter((c) => f.town === "all" || c.town === f.town)
    .filter((c) => !q || c.name.toLowerCase().includes(q) || c.town.toLowerCase().includes(q))
    .map((casino) => ({ casino, miles: haversineMiles(HOME_POINT.lat, HOME_POINT.lng, casino.lat, casino.lng) }));

  const sorters: Record<SortKey, (a: DealRow, b: DealRow) => number> = {
    nearest: (a, b) => a.miles - b.miles,
    value: (a, b) => valueScore(b.casino) - valueScore(a.casino),
    verified: (a, b) => a.casino.verifiedDaysAgo - b.casino.verifiedDaysAgo,
  };
  return rows.sort(sorters[f.sort]);
}

export function hasActiveFilters(f: DealFilters): boolean {
  return f.query.trim() !== "" || f.type !== "all" || f.town !== "all";
}

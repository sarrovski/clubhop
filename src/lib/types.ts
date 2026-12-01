export type OfferType = "freeplay" | "points" | "food" | "birthday";

export interface Casino {
  id: string;
  name: string;
  town: string;
  lat: number;
  lng: number;
  offerType: OfferType;
  offerLabel: string;
  description: string;
  freePlayValue: number;
  bonusPoints: number;
  foodCredit: number;
  freeDrinks: number;
  extra?: string;
  conditions: string[];
  deskHours: string;
  /** Desk opening hour in Pacific time (0–23). */
  deskOpen: number;
  /** Desk closing hour; above 24 means after midnight (26 = 2 am). 24-hour desks use 0 → 24. */
  deskClose: number;
  verifiedDaysAgo: number;
}

export interface Place {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

/** [lng, lat] pairs, GeoJSON order. */
export type LngLat = [number, number];

/** Where distances are measured from. */
export interface Origin {
  label: string;
  lat: number;
  lng: number;
  /** True when it comes from the device's location. */
  isDevice: boolean;
}

export interface ValueTotals {
  freePlay: number;
  bonusPoints: number;
  foodCredit: number;
  freeDrinks: number;
}

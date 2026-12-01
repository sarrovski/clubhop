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

export interface ValueTotals {
  freePlay: number;
  bonusPoints: number;
  foodCredit: number;
  freeDrinks: number;
}

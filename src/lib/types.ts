/**
 * freeplay: a stated amount for joining ("$10 free play", "up to $150 same day").
 * prize:    a chance to win ("win up to $500 in free play").
 * none:     free to join, no published sign-up offer.
 */
export type OfferType = "freeplay" | "prize" | "none";

/** A real casino and its players club, as published on the casino's own site. */
export interface Casino {
  id: string;
  name: string;
  town: string;
  address: string;
  phone?: string;
  lat: number;
  lng: number;
  /** Official players club name, e.g. "Infinity Rewards". */
  club: string;
  offerType: OfferType;
  /** Headline, e.g. "Up to $150 same day" or "Free to join". */
  offerLabel: string;
  /** Largest dollar amount stated in the offer, used only for sorting. Null when there is no offer. */
  offerMax: number | null;
  /** Our plain-language summary. */
  description: string;
  /** The offer word for word from the source page, when it states one. */
  offerQuote?: string;
  /** Other things new members get, from the same source. */
  perks: string[];
  conditions: string[];
  howToClaim: string;
  /** The casino page the offer was read from. */
  sourceUrl: string;
  /** ISO date the source was last read. */
  checkedOn: string;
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

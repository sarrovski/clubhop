import casinosJson from "@data/casinos.json";
import placesJson from "@data/places.json";
import type { Casino, OfferType, Origin, Place } from "./types";

export const CASINOS = casinosJson as Casino[];
export const PLACES = placesJson as Place[];

/** Default point distances are measured from: downtown Reno. */
export const HOME_POINT: Origin = { label: "downtown Reno", lat: 39.5296, lng: -119.8138, isDevice: false };

export const OFFER_TYPE_LABEL: Record<OfferType, string> = {
  freeplay: "Free play",
  prize: "Prize to win",
  none: "Free to join",
};

export const TOWNS = Array.from(new Set(CASINOS.map((c) => c.town)));

/** Date of the most recent check across all offers. */
export const LAST_CHECKED = CASINOS.map((c) => c.checkedOn).sort().at(-1) ?? "";

export function hasOffer(c: Casino): boolean {
  return c.offerType !== "none";
}

export function getCasino(id: string | null | undefined): Casino | undefined {
  return CASINOS.find((c) => c.id === id);
}

export function getPlace(id: string): Place {
  return PLACES.find((p) => p.id === id) ?? PLACES[0];
}

/** Short pin label, e.g. "$150", "Win $500", "Join". */
export function offerShort(c: Casino): string {
  if (c.offerType === "none" || c.offerMax === null) return "Join";
  const amount = `$${c.offerMax.toLocaleString("en-US")}`;
  return c.offerType === "prize" ? `Win ${amount}` : amount;
}

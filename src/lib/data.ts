import casinosJson from "@data/casinos.json";
import placesJson from "@data/places.json";
import type { Casino, OfferType, Origin, Place } from "./types";

export const CASINOS = casinosJson as Casino[];
export const PLACES = placesJson as Place[];

/** Fixed "you are here" point for the prototype: downtown Reno. */
export const HOME_POINT: Origin = { label: "downtown Reno", lat: 39.5296, lng: -119.8138, isDevice: false };

export const OFFER_TYPE_LABEL: Record<OfferType, string> = {
  freeplay: "Free play",
  points: "Points",
  food: "Food & drink",
  birthday: "Birthday",
};

export const TOWNS = Array.from(new Set(CASINOS.map((c) => c.town)));

export function getCasino(id: string | null | undefined): Casino | undefined {
  return CASINOS.find((c) => c.id === id);
}

export function getPlace(id: string): Place {
  return PLACES.find((p) => p.id === id) ?? PLACES[0];
}

/** Short amount for map pins, e.g. "$20", "500 pts". */
export function offerShort(c: Casino): string {
  if (c.freePlayValue) return `$${c.freePlayValue}`;
  if (c.foodCredit) return `$${c.foodCredit} food`;
  if (c.bonusPoints) return `${c.bonusPoints} pts`;
  return OFFER_TYPE_LABEL[c.offerType];
}

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

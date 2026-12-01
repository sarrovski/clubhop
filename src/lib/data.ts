import casinosJson from "@data/casinos.json";
import placesJson from "@data/places.json";
import type { Casino, OfferType, Place } from "./types";

export const CASINOS = casinosJson as Casino[];
export const PLACES = placesJson as Place[];

/** Fixed "you are here" point for the prototype: downtown Reno. */
export const HOME_POINT = { label: "downtown Reno", lat: 39.5296, lng: -119.8138 };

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

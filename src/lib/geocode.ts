import { CASINOS, PLACES } from "./data";
import type { Place } from "./types";

/**
 * Place search with Photon (OpenStreetMap data, free, no key, CORS-enabled, made for
 * search-as-you-type). Results are biased toward the Reno area but not limited to it,
 * so a trip can start in San Francisco or Sacramento.
 */
const PHOTON_URL = "https://photon.komoot.io/api/";
const BIAS = { lat: 39.4, lon: -119.8 };

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_type?: string;
    osm_id?: number;
    name?: string;
    housenumber?: string;
    street?: string;
    city?: string;
    district?: string;
    county?: string;
    state?: string;
    country?: string;
    countrycode?: string;
  };
}

const STATE_CODES: Record<string, string> = {
  Nevada: "NV",
  California: "CA",
  Oregon: "OR",
  Arizona: "AZ",
  Utah: "UT",
  Idaho: "ID",
};

function labelFor(p: PhotonFeature["properties"]): string {
  const street = [p.housenumber, p.street].filter(Boolean).join(" ");
  // County only as a last resort: "Truckee, Nevada, CA" (Nevada County) reads like the wrong state.
  const place = p.city ?? p.district ?? (p.name || street ? undefined : p.county);
  const state = p.state ? (STATE_CODES[p.state] ?? p.state) : undefined;
  const parts = [p.name ?? street, p.name && street ? street : undefined, place, state];
  if (p.countrycode && p.countrycode.toUpperCase() !== "US") parts.push(p.country);
  // Drop empties and repeats ("Reno, Reno, NV").
  return parts.filter((x, i, all): x is string => Boolean(x) && all.indexOf(x) === i).join(", ");
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const params = new URLSearchParams({ q: query, limit: "6", lang: "en", lat: String(BIAS.lat), lon: String(BIAS.lon) });
  const res = await fetch(`${PHOTON_URL}?${params}`, { signal });
  if (!res.ok) throw new Error(`Photon ${res.status}`);
  const json = (await res.json()) as { features: PhotonFeature[] };
  const seen = new Set<string>();
  return json.features
    .map((f) => ({
      id: `geo:${f.properties.osm_type ?? ""}${f.properties.osm_id ?? `${f.geometry.coordinates.join(",")}`}`,
      label: labelFor(f.properties),
      lng: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    }))
    .filter((p) => p.label && !seen.has(p.label) && seen.add(p.label));
}

/** Instant, offline matches: known towns and the casinos themselves. */
export function localMatches(query: string): Place[] {
  const q = query.trim().toLowerCase();
  const casinos: Place[] = CASINOS.map((c) => ({ id: `casino:${c.id}`, label: `${c.name}, ${c.town}`, lat: c.lat, lng: c.lng }));
  const all = [...PLACES, ...casinos];
  if (!q) return PLACES;
  return all.filter((p) => p.label.toLowerCase().includes(q)).slice(0, 5);
}

/** The device's position as a Place. Rejects with a readable message. */
export function currentPlace(): Promise<Place> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Location isn’t available in this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ id: "current", label: "Current location", lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error("Couldn’t get your location. Check that location is allowed for this site.")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

/** True for places that only make sense as coordinates (typed addresses, current location). */
export function isCoordinatePlace(p: Place): boolean {
  return p.id === "current" || p.id.startsWith("geo:") || p.id.startsWith("casino:");
}

/** "Truckee" from "Truckee, CA". */
export function shortLabel(p: Place): string {
  return p.id === "current" ? "you" : p.label.split(",")[0];
}

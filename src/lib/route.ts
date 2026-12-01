import type { LngLat, Place } from "./types";

export interface RouteResult {
  coordinates: LngLat[];
  /** Road distance in miles, or straight-line distance for the fallback. */
  miles: number;
  /** Drive time in minutes; null when we only have a straight line. */
  minutes: number | null;
  source: "osrm" | "straight";
}

const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";
const TIMEOUT_MS = 8000;
const cache = new Map<string, RouteResult>();

function straightLine(from: Place, to: Place): RouteResult {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return {
    coordinates: [
      [from.lng, from.lat],
      [to.lng, to.lat],
    ],
    miles: 2 * R * Math.asin(Math.sqrt(h)),
    minutes: null,
    source: "straight",
  };
}

/** Fetches a driving route from the public OSRM demo server, falling back to a straight line. */
export async function fetchRoute(from: Place, to: Place, signal?: AbortSignal): Promise<RouteResult> {
  // Key by coordinates: "Current location" changes while keeping the same id.
  const key = `${from.lat},${from.lng}->${to.lat},${to.lng}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);

  try {
    const url = `${OSRM_URL}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`OSRM ${res.status}`);
    const json = (await res.json()) as {
      code: string;
      routes?: { distance: number; duration: number; geometry: { coordinates: LngLat[] } }[];
    };
    const route = json.routes?.[0];
    if (json.code !== "Ok" || !route || route.geometry.coordinates.length < 2) throw new Error("No route");
    const result: RouteResult = {
      coordinates: route.geometry.coordinates,
      miles: route.distance / 1609.344,
      minutes: route.duration / 60,
      source: "osrm",
    };
    cache.set(key, result);
    return result;
  } catch (err) {
    if (signal?.aborted) throw err;
    return straightLine(from, to);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

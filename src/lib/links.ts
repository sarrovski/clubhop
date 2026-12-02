import { isCoordinatePlace } from "./geocode";
import type { Casino, Place } from "./types";

export function googleDirectionsUrl(c: Pick<Casino, "lat" | "lng">): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}&travelmode=driving`;
}

export function appleDirectionsUrl(c: Pick<Casino, "lat" | "lng" | "name">): string {
  return `https://maps.apple.com/?daddr=${c.lat},${c.lng}&q=${encodeURIComponent(c.name)}&dirflg=d`;
}

export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
}

/** Google Maps supports up to 9 waypoints in a URL on mobile. */
export function googleTripUrl(from: Place, to: Place, stops: Pick<Casino, "lat" | "lng">[]): string {
  const params = new URLSearchParams({
    api: "1",
    // Typed addresses and "Current location" go as coordinates; known towns by name.
    origin: isCoordinatePlace(from) ? `${from.lat},${from.lng}` : from.label,
    destination: isCoordinatePlace(to) ? `${to.lat},${to.lng}` : to.label,
    travelmode: "driving",
  });
  if (stops.length) params.set("waypoints", stops.slice(0, 9).map((s) => `${s.lat},${s.lng}`).join("|"));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

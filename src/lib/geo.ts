import type { LngLat } from "./types";

const MILES_PER_DEG_LAT = 69.0;

/** Great-circle distance in miles. */
export function haversineMiles(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

interface Projected {
  x: number;
  y: number;
}

function project([lng, lat]: LngLat, cosLat: number): Projected {
  return { x: lng * cosLat * MILES_PER_DEG_LAT, y: lat * MILES_PER_DEG_LAT };
}

export interface RouteMatch {
  /** Shortest distance from the point to the route, in miles. */
  offRouteMiles: number;
  /** How far along the route the closest point is, in miles. Used for ordering stops. */
  alongMiles: number;
}

/**
 * Distance from a point to a polyline using a local equirectangular projection.
 * Accurate to well under 1% at the scale of a regional road trip.
 */
export function matchToRoute(point: LngLat, line: LngLat[]): RouteMatch {
  if (line.length === 0) return { offRouteMiles: Infinity, alongMiles: 0 };
  const cosLat = Math.cos((point[1] * Math.PI) / 180);
  const p = project(point, cosLat);
  if (line.length === 1) {
    const a = project(line[0], cosLat);
    return { offRouteMiles: Math.hypot(p.x - a.x, p.y - a.y), alongMiles: 0 };
  }

  let best = Infinity;
  let bestAlong = 0;
  let travelled = 0;
  let a = project(line[0], cosLat);
  for (let i = 1; i < line.length; i++) {
    const b = project(line[i], cosLat);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
    const d = Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
    const segLen = Math.sqrt(len2);
    if (d < best) {
      best = d;
      bestAlong = travelled + t * segLen;
    }
    travelled += segLen;
    a = b;
  }
  return { offRouteMiles: best, alongMiles: bestAlong };
}

export function boundsOf(points: LngLat[]): [LngLat, LngLat] {
  let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
  for (const [lng, lat] of points) {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  }
  return [[minLng, minLat], [maxLng, maxLat]];
}

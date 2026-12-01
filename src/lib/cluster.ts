import type { Map as MlMap } from "maplibre-gl";
import { boundsOf } from "./geo";
import type { LngLat } from "./types";

export interface Cluster<T> {
  items: T[];
  /** Average position of the members. */
  lngLat: LngLat;
}

/**
 * Greedy screen-space clustering: items whose pins would overlap at the current zoom
 * (closer than `box` pixels on both axes) share one marker. Cheap for small sets, and
 * it works with HTML markers, unlike the GeoJSON-source clustering built into MapLibre.
 */
export function clusterOnScreen<T>(
  map: MlMap,
  items: T[],
  position: (item: T) => LngLat,
  box: { w: number; h: number },
): Cluster<T>[] {
  const groups: { seed: { x: number; y: number }; items: T[] }[] = [];
  for (const item of items) {
    const p = map.project(position(item));
    const group = groups.find((g) => Math.abs(g.seed.x - p.x) < box.w && Math.abs(g.seed.y - p.y) < box.h);
    if (group) group.items.push(item);
    else groups.push({ seed: { x: p.x, y: p.y }, items: [item] });
  }
  return groups.map((g) => {
    const pts = g.items.map(position);
    const lng = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const lat = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return { items: g.items, lngLat: [lng, lat] };
  });
}

/** Zooms in far enough to separate a cluster's members. */
export function zoomToCluster(map: MlMap, points: LngLat[]): void {
  const [[w, s], [e, n]] = boundsOf(points);
  if (Math.abs(e - w) < 1e-4 && Math.abs(n - s) < 1e-4) {
    map.easeTo({ center: points[0], zoom: Math.min(map.getZoom() + 3, 17), duration: 400 });
    return;
  }
  map.fitBounds([[w, s], [e, n]], { padding: 96, maxZoom: 16, duration: 400 });
}

/** "1–3" for consecutive stop numbers, "1, 2, 4" otherwise. */
export function rangeLabel(numbers: number[]): string {
  const sorted = [...numbers].sort((a, b) => a - b);
  const consecutive = sorted.every((n, i) => i === 0 || n === sorted[i - 1] + 1);
  return consecutive && sorted.length > 2 ? `${sorted[0]}–${sorted[sorted.length - 1]}` : sorted.join(", ");
}

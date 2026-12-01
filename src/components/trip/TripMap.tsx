"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MlMap, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { clusterOnScreen, rangeLabel, zoomToCluster } from "@/lib/cluster";
import { boundsOf } from "@/lib/geo";
import type { RouteResult } from "@/lib/route";
import type { LngLat, Place } from "@/lib/types";
import type { Stop } from "./plan";

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const LOAD_TIMEOUT_MS = 15000;
const INK = "#000000";

type MapLib = typeof import("maplibre-gl");
type Status = "loading" | "ready" | "error";

interface TripMapProps {
  route: RouteResult | null;
  from: Place;
  to: Place;
  stops: Stop[];
  others: Stop[];
  onSelect: (id: string) => void;
  /** Heights covered by the floating header and the bottom sheet, so the route is framed between them. */
  topInset: number;
  bottomInset: number;
  /** Width covered by the desktop sidebar. */
  leftInset?: number;
}

export function TripMap({ route, from, to, stops, others, onSelect, topInset, bottomInset, leftInset = 0 }: TripMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const libRef = useRef<MapLib | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [status, setStatus] = useState<Status>("loading");
  /** Bumped after every zoom, so overlapping stops are re-clustered for the new scale. */
  const [zoomTick, setZoomTick] = useState(0);

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    (async () => {
      try {
        const lib = (await import("maplibre-gl")) as unknown as MapLib & { default?: MapLib };
        const ml = (lib.default ?? lib) as MapLib;
        if (cancelled || !containerRef.current) return;
        libRef.current = ml;
        const map = new ml.Map({
          container: containerRef.current,
          style: STYLE_URL,
          center: [-119.85, 39.25],
          zoom: 8,
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
          cooperativeGestures: false,
        });
        map.touchZoomRotate.disableRotation();
        map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
        mapRef.current = map;

        timeout = setTimeout(() => {
          if (!cancelled && !map.loaded()) setStatus((s) => (s === "loading" ? "error" : s));
        }, LOAD_TIMEOUT_MS);

        map.on("zoomend", () => !cancelled && setZoomTick((t) => t + 1));
        map.on("load", () => {
          if (cancelled) return;
          map.addSource("route", { type: "geojson", data: emptyLine() });
          map.addLayer({
            id: "route-casing",
            type: "line",
            source: "route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": "#ffffff", "line-width": 9 },
          });
          map.addLayer({
            id: "route-line",
            type: "line",
            source: "route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": INK, "line-width": 5 },
          });
          setStatus("ready");
        });
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Route line.
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    const source = map.getSource("route") as GeoJSONSource | undefined;
    source?.setData(route ? lineOf(route.coordinates) : emptyLine());
    map.setPaintProperty("route-line", "line-dasharray", route?.source === "straight" ? [1.5, 1.5] : [1, 0]);
  }, [route, status]);

  // Markers.
  useEffect(() => {
    const map = mapRef.current;
    const ml = libRef.current;
    if (status !== "ready" || !map || !ml) return;
    markersRef.current.forEach((m) => m.remove());
    const add = (el: HTMLElement, lngLat: LngLat) => new ml.Marker({ element: el }).setLngLat(lngLat).addTo(map);

    const markers: Marker[] = [];
    for (const s of others) markers.push(add(dotEl(), [s.casino.lng, s.casino.lat]));
    markers.push(add(endpointEl("start"), [from.lng, from.lat]));
    markers.push(add(endpointEl("end"), [to.lng, to.lat]));
    // Stops whose pins would overlap at this zoom share one pin ("1–3"); tapping it zooms in.
    const numbered = stops.map((s, i) => ({ stop: s, n: i + 1 }));
    const clusters = clusterOnScreen(map, numbered, ({ stop }) => [stop.casino.lng, stop.casino.lat], { w: 30, h: 30 });
    for (const c of [...clusters].reverse()) {
      if (c.items.length === 1) {
        const { stop, n } = c.items[0];
        markers.push(add(stopEl(n, stop.casino.name, () => onSelectRef.current(stop.casino.id)), c.lngLat));
      } else {
        const label = rangeLabel(c.items.map((i) => i.n));
        const names = c.items.map((i) => `${i.n}. ${i.stop.casino.name}`).join(", ");
        const points = c.items.map((i) => [i.stop.casino.lng, i.stop.casino.lat] as LngLat);
        markers.push(add(stopClusterEl(label, `Stops ${names}. Zoom in to see them`, () => zoomToCluster(map, points)), c.lngLat));
      }
    }
    markersRef.current = markers;
  }, [stops, others, from, to, status, zoomTick]);

  // Frame the route between the header and the sheet. Refit when the route changes, or when the
  // panels settle to a noticeably different size (not on every small resize).
  const fittedRef = useRef<{ route: RouteResult | null; top: number; bottom: number; left: number }>({
    route: null,
    top: 0,
    bottom: 0,
    left: 0,
  });
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map || !route) return;
    const last = fittedRef.current;
    const moved =
      Math.abs(last.top - topInset) > 24 || Math.abs(last.bottom - bottomInset) > 24 || last.left !== leftInset;
    if (last.route === route && !moved) return;
    fittedRef.current = { route, top: topInset, bottom: bottomInset, left: leftInset };
    const h = map.getContainer().clientHeight;
    const top = topInset + 24;
    // + room for the attribution bar and a pin above the sheet
    const bottom = Math.max(24, Math.min(bottomInset + 52, h - top - 80));
    map.fitBounds(boundsOf(route.coordinates), {
      padding: { top, left: leftInset + 40, right: 56, bottom },
      duration: last.route === route ? 200 : 500,
      maxZoom: 13,
    });
  }, [route, status, topInset, bottomInset, leftInset]);

  return (
    <div
      className="trip-map absolute inset-0 bg-surface"
      style={{ "--sheet-h": `${bottomInset}px` } as React.CSSProperties}
    >
      <div
        ref={containerRef}
        // MapLibre's CSS forces position: relative on the container, so size it explicitly.
        className="h-full w-full"
        role="region"
        aria-label={`Map of the route from ${from.label} to ${to.label}`}
      />
      {status === "loading" && (
        <div
          className="absolute inset-x-0 flex items-start justify-center bg-surface"
          style={{ top: 0, bottom: 0, paddingTop: topInset + 32 }}
          role="status"
        >
          <span className="flex items-center gap-3 rounded-full bg-white px-4 py-3 text-base font-medium shadow-card">
            <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-ink" />
            Loading map…
          </span>
        </div>
      )}
      {status === "error" && (
        <div
          className="absolute inset-0 flex items-start justify-center bg-surface px-8 text-center"
          style={{ paddingTop: topInset + 32 }}
          role="status"
        >
          <p className="text-base text-muted">
            The map couldn’t load on this connection. Your stops are still listed below.
          </p>
        </div>
      )}
    </div>
  );
}

function emptyLine(): GeoJSON.Feature<GeoJSON.LineString> {
  return lineOf([]);
}

function lineOf(coordinates: LngLat[]): GeoJSON.Feature<GeoJSON.LineString> {
  return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } };
}

function stopEl(n: number, name: string, onClick: () => void): HTMLElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", `Stop ${n}: ${name}`);
  btn.className = "flex h-11 w-11 items-center justify-center";
  btn.innerHTML = `<span aria-hidden="true" class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-ink text-sm font-bold text-white shadow-pin">${n}</span>`;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return btn;
}

function stopClusterEl(label: string, ariaLabel: string, onClick: () => void): HTMLElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", ariaLabel);
  btn.className = "flex min-h-11 min-w-11 items-center justify-center";
  btn.innerHTML = `<span aria-hidden="true" class="flex h-9 items-center justify-center whitespace-nowrap rounded-full border-2 border-white bg-ink px-3 text-sm font-bold text-white shadow-pin outline outline-2 outline-offset-2 outline-ink/30">${label}</span>`;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return btn;
}

function dotEl(): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.className = "h-3 w-3 rounded-full border-2 border-white bg-control";
  return el;
}

function endpointEl(kind: "start" | "end"): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.className =
    kind === "start"
      ? "h-4 w-4 rounded-full border-4 border-ink bg-white"
      : "h-4 w-4 border-2 border-white bg-ink outline outline-1 outline-ink";
  return el;
}

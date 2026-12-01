"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MlMap, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { clusterOnScreen, zoomToCluster, type Cluster } from "@/lib/cluster";
import { offerShort } from "@/lib/data";
import { boundsOf } from "@/lib/geo";
import { loadMapLib, MAP_STYLE_URL, type MapLib } from "@/lib/maplibre";
import type { LngLat, Origin } from "@/lib/types";
import type { DealRow } from "./filters";

interface DealsMapProps {
  rows: DealRow[];
  origin: Origin;
  isJoined: (id: string) => boolean;
  onOpen: (id: string) => void;
}

type Status = "loading" | "ready" | "error";

/** Price pins are wide pills, so they overlap sooner horizontally than vertically. */
const PIN_BOX = { w: 76, h: 34 };

const PILL = "whitespace-nowrap rounded-full border-2 border-white px-2.5 py-1 text-sm font-bold shadow-pin";

/**
 * All visible deals as price pins. Pins that would overlap at the current zoom merge into
 * a cluster ("3 deals"); tapping it zooms in until they separate. Tapping a pin opens the deal.
 */
export function DealsMap({ rows, origin, isJoined, onOpen }: DealsMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const libRef = useRef<MapLib | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const [status, setStatus] = useState<Status>("loading");
  /** Bumped after every zoom, so clusters are recomputed for the new scale. */
  const [zoomTick, setZoomTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timeout = setTimeout(() => !cancelled && setStatus((s) => (s === "loading" ? "error" : s)), 15000);
    loadMapLib()
      .then((ml) => {
        if (cancelled || !containerRef.current) return;
        libRef.current = ml;
        const map = new ml.Map({
          container: containerRef.current,
          style: MAP_STYLE_URL,
          center: [-119.6, 39.2],
          zoom: 7.5,
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
        });
        map.touchZoomRotate.disableRotation();
        map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        map.on("load", () => !cancelled && setStatus("ready"));
        map.on("zoomend", () => !cancelled && setZoomTick((t) => t + 1));
        mapRef.current = map;
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      markersRef.current.forEach((m) => m.remove());
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Frame all visible deals when the list changes (not on every zoom).
  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    const pts: LngLat[] = rows.map((r) => [r.casino.lng, r.casino.lat]);
    if (origin.isDevice) pts.push([origin.lng, origin.lat]);
    if (pts.length) map.fitBounds(boundsOf(pts), { padding: 56, maxZoom: 13, duration: 400 });
  }, [rows, origin, status]);

  // Markers, clustered for the current zoom.
  useEffect(() => {
    const map = mapRef.current;
    const ml = libRef.current;
    if (status !== "ready" || !map || !ml) return;
    markersRef.current.forEach((m) => m.remove());
    const markers: Marker[] = [];
    const add = (el: HTMLElement, at: LngLat) => markers.push(new ml.Marker({ element: el }).setLngLat(at).addTo(map));

    if (origin.isDevice) {
      const me = document.createElement("div");
      me.setAttribute("aria-hidden", "true");
      me.className = "h-4 w-4 rounded-full border-[3px] border-white bg-ink shadow-pin outline outline-2 outline-ink/20";
      add(me, [origin.lng, origin.lat]);
    }

    const clusters = clusterOnScreen(map, rows, (r) => [r.casino.lng, r.casino.lat], PIN_BOX);
    for (const cluster of clusters) {
      add(
        cluster.items.length === 1 ? dealPin(cluster.items[0], isJoined, onOpenRef) : clusterPin(map, cluster, isJoined),
        cluster.lngLat,
      );
    }
    markersRef.current = markers;
  }, [rows, origin, isJoined, status, zoomTick]);

  return (
    <div className="relative h-[62dvh] overflow-hidden rounded-panel bg-surface ring-1 ring-black/5 md:h-[70vh]">
      <div ref={containerRef} className="h-full w-full" role="region" aria-label="Map of deals" />
      {status !== "ready" && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface px-8 text-center" role="status">
          {status === "loading" ? (
            <span className="flex items-center gap-3 rounded-full bg-white px-4 py-3 text-base font-medium shadow-card">
              <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-ink" />
              Loading map…
            </span>
          ) : (
            <p className="text-base text-muted">The map couldn’t load on this connection. Switch back to the list.</p>
          )}
        </div>
      )}
    </div>
  );
}

function pinButton(label: string, inner: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", label);
  btn.className = "flex min-h-11 min-w-11 items-center justify-center";
  btn.innerHTML = inner;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return btn;
}

function dealPin(
  { casino }: DealRow,
  isJoined: (id: string) => boolean,
  onOpenRef: { current: (id: string) => void },
): HTMLElement {
  const joined = isJoined(casino.id);
  return pinButton(
    `${casino.name}, ${joined ? "joined" : casino.offerLabel}`,
    `<span aria-hidden="true" class="${PILL} ${joined ? "bg-surface-strong text-muted" : "bg-ink text-white"}">${
      joined ? "Joined" : offerShort(casino)
    }</span>`,
    () => onOpenRef.current(casino.id),
  );
}

function clusterPin(map: MlMap, cluster: Cluster<DealRow>, isJoined: (id: string) => boolean): HTMLElement {
  const n = cluster.items.length;
  const freePlay = cluster.items
    .filter((r) => !isJoined(r.casino.id))
    .reduce((sum, r) => sum + r.casino.freePlayValue, 0);
  const names = cluster.items.map((r) => r.casino.name).join(", ");
  return pinButton(
    `${n} deals here: ${names}. Zoom in to see them`,
    `<span aria-hidden="true" class="${PILL} flex items-center gap-1.5 bg-white py-1.5 pl-1.5 text-ink ring-1 ring-black/10">
       <span class="flex h-6 min-w-6 items-center justify-center rounded-full bg-ink px-1.5 text-white">${n}</span>
       deals${freePlay ? ` · $${freePlay}` : ""}
     </span>`,
    () => zoomToCluster(map, cluster.items.map((r) => [r.casino.lng, r.casino.lat])),
  );
}

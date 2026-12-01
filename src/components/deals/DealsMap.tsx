"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MlMap, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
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

/** All visible deals as price pins. Tapping a pin opens the casino sheet. */
export function DealsMap({ rows, origin, isJoined, onOpen }: DealsMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const libRef = useRef<MapLib | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const [status, setStatus] = useState<Status>("loading");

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

  useEffect(() => {
    const map = mapRef.current;
    const ml = libRef.current;
    if (status !== "ready" || !map || !ml) return;
    markersRef.current.forEach((m) => m.remove());
    const markers: Marker[] = [];

    if (origin.isDevice) {
      const me = document.createElement("div");
      me.setAttribute("aria-hidden", "true");
      me.className = "h-4 w-4 rounded-full border-[3px] border-white bg-ink shadow-pin outline outline-2 outline-ink/20";
      markers.push(new ml.Marker({ element: me }).setLngLat([origin.lng, origin.lat]).addTo(map));
    }

    for (const { casino } of rows) {
      const joined = isJoined(casino.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", `${casino.name}, ${joined ? "joined" : casino.offerLabel}`);
      btn.className = "flex min-h-11 min-w-11 items-center justify-center";
      btn.innerHTML = `<span aria-hidden="true" class="whitespace-nowrap rounded-full border-2 border-white px-2.5 py-1 text-sm font-bold shadow-pin ${
        joined ? "bg-surface-strong text-muted" : "bg-ink text-white"
      }">${joined ? "Joined" : offerShort(casino)}</span>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        onOpenRef.current(casino.id);
      });
      markers.push(new ml.Marker({ element: btn }).setLngLat([casino.lng, casino.lat]).addTo(map));
    }
    markersRef.current = markers;

    const pts: LngLat[] = rows.map((r) => [r.casino.lng, r.casino.lat]);
    if (origin.isDevice) pts.push([origin.lng, origin.lat]);
    if (pts.length) map.fitBounds(boundsOf(pts), { padding: 56, maxZoom: 13, duration: 400 });
  }, [rows, origin, isJoined, status]);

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

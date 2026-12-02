"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CASINOS, getCasino, getPlace } from "@/lib/data";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";
import type { Place } from "@/lib/types";
import { useMediaQuery, WEB_LAYOUT_QUERY } from "@/lib/useMediaQuery";
import { useApp } from "../AppProvider";
import { useToast } from "../Toaster";
import { PlaceFields } from "./PlaceFields";
import { planTrip } from "./plan";
import { TripMap } from "./TripMap";
import { TripSheet } from "./TripSheet";
import { useRoute } from "./useRoute";

interface SavedTrip {
  from: Place;
  to: Place;
  detour: number;
}

const DEFAULT_TRIP: SavedTrip = { from: getPlace("reno"), to: getPlace("south-lake-tahoe"), detour: 2 };

/** Reads the saved trip, upgrading the older { fromId, toId } shape. */
function loadTrip(): SavedTrip {
  const raw = readJson<Partial<SavedTrip> & { fromId?: string; toId?: string }>(STORAGE_KEYS.trip, {});
  const valid = (p: unknown): p is Place =>
    typeof p === "object" && p !== null && typeof (p as Place).lat === "number" && typeof (p as Place).label === "string";
  return {
    from: valid(raw.from) ? raw.from : raw.fromId ? getPlace(raw.fromId) : DEFAULT_TRIP.from,
    to: valid(raw.to) ? raw.to : raw.toId ? getPlace(raw.toId) : DEFAULT_TRIP.to,
    detour: typeof raw.detour === "number" ? raw.detour : DEFAULT_TRIP.detour,
  };
}

/** Tracks an element's height. When `freeze` is true the last value is kept. */
function useHeight<T extends HTMLElement>(initial: number, freeze = false) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(initial);
  const freezeRef = useRef(freeze);
  freezeRef.current = freeze;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (!freezeRef.current) setHeight(el.offsetHeight);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}

export function TripScreen() {
  const { isJoined, joined, openCasino } = useApp();
  const toast = useToast();
  const isWeb = useMediaQuery(WEB_LAYOUT_QUERY);
  const [trip, setTrip] = useState<SavedTrip>(loadTrip);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState(false);
  const [headerRef, headerHeight] = useHeight<HTMLElement>(180);
  // Frame the map against the resting (collapsed) sheet, not the expanded one.
  const [sheetRef, sheetHeight] = useHeight<HTMLElement>(360, expanded);

  const { from, to } = trip;
  const { route, loading } = useRoute(from, to);

  useEffect(() => writeJson(STORAGE_KEYS.trip, trip), [trip]);
  // A different route means a different set of stops: start fresh.
  useEffect(() => setRemovedIds(new Set()), [from, to]);

  const plan = useMemo(
    () => (route ? planTrip(CASINOS, route.coordinates, trip.detour, isJoined, removedIds) : null),
    // `joined` drives isJoined; list it so the plan updates when clubs change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, trip.detour, joined, removedIds],
  );

  const removeStop = (id: string) => {
    setRemovedIds((prev) => new Set(prev).add(id));
    toast(`${getCasino(id)?.name ?? "Stop"} removed from this trip`, {
      label: "Undo",
      onAction: () =>
        setRemovedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        }),
    });
  };

  return (
    <div className="fixed inset-0 mx-auto max-w-app animate-fade-in overflow-hidden md:top-topbar md:max-w-none">
      <TripMap
        route={route}
        from={from}
        to={to}
        stops={plan?.stops ?? []}
        others={[...(plan?.others ?? []), ...(plan?.removed ?? [])]}
        onSelect={openCasino}
        // Phones: header on top, sheet at the bottom. Web: one sidebar on the left.
        topInset={isWeb ? 0 : headerHeight}
        bottomInset={isWeb ? 0 : sheetHeight}
        leftInset={isWeb ? 400 + 16 : 0}
      />

      <div className="contents md:absolute md:top-4 md:bottom-4 md:left-4 md:z-10 md:flex md:w-sidebar md:flex-col md:gap-3">
        <header
          ref={headerRef}
          className="absolute inset-x-0 top-0 z-10 px-3 pt-[max(12px,env(safe-area-inset-top))] md:static md:p-0"
        >
          <div className="glass-strong rounded-panel p-3 shadow-glass ring-1 ring-black/5">
            <h1 className="px-1 pb-2 text-title font-bold">Plan a trip</h1>
            <PlaceFields from={from} to={to} onChange={(f, t) => setTrip((prev) => ({ ...prev, from: f, to: t }))} />
          </div>
        </header>

        <TripSheet
          ref={sheetRef}
          plan={plan}
          route={route}
          loading={loading}
          from={from}
          to={to}
          detour={trip.detour}
          onDetourChange={(detour) => setTrip((t) => ({ ...t, detour }))}
          expanded={expanded}
          onToggle={() => setExpanded((e) => !e)}
          onOpenCasino={openCasino}
          onRemoveStop={removeStop}
          onRestoreStops={() => setRemovedIds(new Set())}
          maxHeight={isWeb ? undefined : `calc(100% - ${headerHeight + 12}px)`}
        />
      </div>
    </div>
  );
}

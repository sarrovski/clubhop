"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CASINOS, getPlace } from "@/lib/data";
import { useMediaQuery, WEB_LAYOUT_QUERY } from "@/lib/useMediaQuery";
import { useApp } from "../AppProvider";
import { PlaceFields } from "./PlaceFields";
import { planTrip } from "./plan";
import { TripMap } from "./TripMap";
import { TripSheet } from "./TripSheet";
import { useRoute } from "./useRoute";

const DEFAULT_DETOUR = 2;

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
  const isWeb = useMediaQuery(WEB_LAYOUT_QUERY);
  const [fromId, setFromId] = useState("reno");
  const [toId, setToId] = useState("south-lake-tahoe");
  const [detour, setDetour] = useState(DEFAULT_DETOUR);
  const [expanded, setExpanded] = useState(false);
  const [headerRef, headerHeight] = useHeight<HTMLElement>(180);
  // Frame the map against the resting (collapsed) sheet, not the expanded one.
  const [sheetRef, sheetHeight] = useHeight<HTMLElement>(360, expanded);

  const from = useMemo(() => getPlace(fromId), [fromId]);
  const to = useMemo(() => getPlace(toId), [toId]);
  const { route, loading } = useRoute(from, to);

  const plan = useMemo(
    () => (route ? planTrip(CASINOS, route.coordinates, detour, isJoined) : null),
    // `joined` drives isJoined; list it so the plan updates when clubs change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, detour, joined],
  );

  return (
    <div className="fixed inset-0 mx-auto max-w-app animate-fade-in overflow-hidden md:top-topbar md:max-w-none">
      <TripMap
        route={route}
        from={from}
        to={to}
        stops={plan?.stops ?? []}
        others={plan?.others ?? []}
        onSelect={openCasino}
        // Phones: header on top, sheet at the bottom. Web: one sidebar on the left.
        topInset={isWeb ? 0 : headerHeight}
        bottomInset={isWeb ? 0 : sheetHeight}
        leftInset={isWeb ? 400 + 16 : 0}
      />

      <div className="contents md:absolute md:top-4 md:bottom-4 md:left-4 md:z-10 md:flex md:w-sidebar md:flex-col md:gap-3">

      <header ref={headerRef} className="absolute inset-x-0 top-0 z-10 px-3 pt-[max(12px,env(safe-area-inset-top))] md:static md:p-0">
        <div className="glass-strong rounded-panel p-3 shadow-glass ring-1 ring-black/5">
          <h1 className="px-1 pb-2 text-title font-bold">Plan a trip</h1>
          <PlaceFields
            fromId={fromId}
            toId={toId}
            onChange={(f, t) => {
              setFromId(f);
              setToId(t);
            }}
          />
        </div>
      </header>

      <TripSheet
        ref={sheetRef}
        plan={plan}
        route={route}
        loading={loading}
        from={from}
        to={to}
        detour={detour}
        onDetourChange={setDetour}
        expanded={expanded}
        onToggle={() => setExpanded((e) => !e)}
        onOpenCasino={openCasino}
        maxHeight={isWeb ? undefined : `calc(100% - ${headerHeight + 12}px)`}
      />
      </div>
    </div>
  );
}

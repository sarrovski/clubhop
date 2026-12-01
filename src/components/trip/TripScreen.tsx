"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CASINOS, getPlace } from "@/lib/data";
import { useApp } from "../AppProvider";
import { PlaceFields } from "./PlaceFields";
import { planTrip } from "./plan";
import { TripMap } from "./TripMap";
import { TripSheet } from "./TripSheet";
import { useRoute } from "./useRoute";

const DEFAULT_DETOUR = 2;

export function TripScreen() {
  const { isJoined, joined, openCasino } = useApp();
  const [fromId, setFromId] = useState("reno");
  const [toId, setToId] = useState("south-lake-tahoe");
  const [detour, setDetour] = useState(DEFAULT_DETOUR);
  const [expanded, setExpanded] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(320);
  const sheetRef = useRef<HTMLElement>(null);
  const expandedRef = useRef(expanded);
  expandedRef.current = expanded;

  const from = useMemo(() => getPlace(fromId), [fromId]);
  const to = useMemo(() => getPlace(toId), [toId]);
  const { route, loading } = useRoute(from, to);

  const plan = useMemo(
    () => (route ? planTrip(CASINOS, route.coordinates, detour, isJoined) : null),
    // `joined` drives isJoined; list it so the plan updates when clubs change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, detour, joined],
  );

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    // Track the collapsed height only, so the map frames the route above the resting sheet.
    const ro = new ResizeObserver(() => {
      if (!expandedRef.current) setSheetHeight(el.offsetHeight);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex h-[calc(100dvh-var(--spacing-nav)-env(safe-area-inset-bottom))] flex-col animate-fade-in">
      <header className="shrink-0 px-gutter pt-4 pb-3">
        <h1 className="text-headline font-bold">Plan a trip</h1>
        <div className="mt-3">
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

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <TripMap
          route={route}
          from={from}
          to={to}
          stops={plan?.stops ?? []}
          others={plan?.others ?? []}
          onSelect={openCasino}
          bottomInset={sheetHeight}
        />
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
        />
      </div>
    </div>
  );
}

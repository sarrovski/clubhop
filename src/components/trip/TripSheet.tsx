"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { forwardRef } from "react";
import { hasOffer } from "@/lib/data";
import { formatDuration, formatMiles, plural } from "@/lib/format";
import { googleTripUrl } from "@/lib/links";
import type { RouteResult } from "@/lib/route";
import type { Place } from "@/lib/types";
import { ButtonLink } from "../ui/Button";
import { DetourSlider } from "./DetourSlider";
import type { TripPlan } from "./plan";
import { StopList } from "./StopList";

interface TripSheetProps {
  plan: TripPlan | null;
  route: RouteResult | null;
  loading: boolean;
  from: Place;
  to: Place;
  detour: number;
  onDetourChange: (miles: number) => void;
  expanded: boolean;
  onToggle: () => void;
  onOpenCasino: (id: string) => void;
  onRemoveStop: (id: string) => void;
  onRestoreStops: () => void;
  maxHeight?: string;
}

/** Persistent (non-modal) bottom sheet over the map. */
export const TripSheet = forwardRef<HTMLElement, TripSheetProps>(function TripSheet(
  { plan, route, loading, from, to, detour, onDetourChange, expanded, onToggle, onOpenCasino, onRemoveStop, onRestoreStops, maxHeight },
  ref,
) {
  const stops = plan?.stops ?? [];
  const offers = stops.filter((s) => hasOffer(s.casino)).map((s) => s.casino.offerLabel);
  const ready = !loading && plan && route;

  return (
    <section
      ref={ref}
      aria-labelledby="trip-sheet-title"
      style={{ maxHeight }}
      className="glass-strong absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-sheet shadow-sheet ring-1 ring-glass-edge md:static md:min-h-0 md:flex-1 md:rounded-panel md:pt-4 md:shadow-glass"
    >
      {/* Grab handle: mouse/touch convenience; keyboard users use the List button. */}
      <div aria-hidden="true" onClick={onToggle} className="flex h-6 w-full shrink-0 cursor-pointer items-center justify-center md:hidden">
        <span className="h-1 w-10 rounded-full bg-black/15" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter">
        {ready ? (
          <div aria-live="polite">
            <div className="flex items-start justify-between gap-2">
              <h2 id="trip-sheet-title" className="text-title font-bold">
                {stops.length ? `${plural(stops.length, "club", "clubs")} on your route` : "No clubs on your route"}
              </h2>
              {stops.length > 0 && (
                <button
                  type="button"
                  onClick={onToggle}
                  aria-expanded={expanded}
                  aria-controls="trip-stop-list"
                  className="-mt-2 -mr-1 inline-flex min-h-tap shrink-0 md:hidden items-center gap-1 rounded-full bg-black/5 px-4 text-base font-semibold hover:bg-black/10"
                >
                  {expanded ? "Hide" : "List"}
                  {expanded ? (
                    <ChevronDown aria-hidden="true" className="h-5 w-5" />
                  ) : (
                    <ChevronUp aria-hidden="true" className="h-5 w-5" />
                  )}
                  <span className="sr-only"> stops in order</span>
                </button>
              )}
            </div>
            <p className="mt-0.5 text-sm text-muted">
              {formatMiles(route.miles)}
              {route.minutes === null
                ? " straight line"
                : stops.length
                  ? ` · about ${formatDuration(route.minutes + plan.addedMinutes)} with stops (${formatDuration(route.minutes)} driving)`
                  : ` · ${formatDuration(route.minutes)} driving`}
            </p>
            {offers.length > 0 ? (
              <p className="mt-2 text-base leading-6">
                <span className="font-semibold">{plural(offers.length, "sign-up offer", "sign-up offers")}: </span>
                <span className="font-semibold text-money">{offers.join(" · ")}</span>
              </p>
            ) : stops.length > 0 ? (
              <p className="mt-2 text-base text-muted">These clubs are free to join but publish no sign-up offer.</p>
            ) : (
              <p className="mt-2 text-base text-muted">Raise the max detour to find clubs near this route.</p>
            )}
          </div>
        ) : (
          <div role="status" aria-label="Finding your route">
            <h2 id="trip-sheet-title" className="sr-only">
              Finding your route
            </h2>
            <div className="h-7 w-56 animate-pulse rounded-md bg-black/10" />
            <div className="mt-2 h-4 w-32 animate-pulse rounded-md bg-black/10" />
            <div className="mt-3 h-6 w-72 max-w-full animate-pulse rounded-md bg-black/10" />
          </div>
        )}

        <div className="mt-3">
          <DetourSlider value={detour} onChange={onDetourChange} />
        </div>

        {ready && plan.widen && (
          <button
            type="button"
            onClick={() => onDetourChange(plan.widen!.miles)}
            className="-mx-2 flex min-h-tap items-center rounded-input px-2 text-left text-base font-medium text-ink underline underline-offset-4 hover:bg-black/5"
          >
            Allow {plan.widen.miles} mi detour to add {plural(plan.widen.added, "more stop", "more stops")}
          </button>
        )}

        {route?.source === "straight" && (
          <p className="mt-2 text-sm text-muted">
            Live directions are unavailable, so this is a straight line and detours are approximate.
          </p>
        )}

        <div id="trip-stop-list" className={`pb-2 md:mt-2 md:block ${expanded ? "" : "hidden"}`}>
          {ready && stops.length > 0 && <StopList stops={stops} onOpen={onOpenCasino} onRemove={onRemoveStop} />}
          {ready && plan.removed.length > 0 && (
            <p className="flex flex-wrap items-center gap-x-2 py-2 text-sm text-muted">
              {plural(plan.removed.length, "stop", "stops")} removed from this trip.
              <button
                type="button"
                onClick={onRestoreStops}
                className="inline-flex min-h-tap items-center font-semibold text-ink underline underline-offset-4"
              >
                Restore
              </button>
            </p>
          )}
          {ready && stops.length > 0 && (
            <p className="py-2 text-sm text-muted">
              Times include about 15 min at each desk. Offers change; check each casino’s site before you go. Set yourself a budget, and stick to it.
            </p>
          )}
          {ready && plan.skippedJoined.length > 0 && (
            <p className="py-3 text-sm text-muted">
              Skipping {plural(plan.skippedJoined.length, "club", "clubs")} you already joined:{" "}
              {plan.skippedJoined.map((s) => s.casino.name).join(", ")}.
            </p>
          )}
          {stops.length > 9 && (
            <p className="py-2 text-sm text-muted">Google Maps opens with the first 9 stops.</p>
          )}
        </div>
      </div>

      <div className="shrink-0 px-gutter pt-2 pb-[calc(var(--spacing-nav-clear)+env(safe-area-inset-bottom))] md:pb-4">
        <ButtonLink
          block
          external
          href={googleTripUrl(from, to, stops.map((s) => s.casino))}
          aria-disabled={!ready}
          onClick={(e) => {
            if (!ready) e.preventDefault();
          }}
          className={ready ? "" : "opacity-40"}
        >
          Start trip
        </ButtonLink>
      </div>
    </section>
  );
});

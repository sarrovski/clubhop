"use client";

import {
  ChevronDown,
  Heart,
  LayoutList,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { CASINOS, hasOffer, OFFER_TYPE_LABEL, TOWNS } from "@/lib/data";
import { plural } from "@/lib/format";
import { HERO_PHOTOS } from "@/lib/images";
import type { OfferType } from "@/lib/types";
import { useApp } from "../AppProvider";
import { Disclaimer } from "../Disclaimer";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { OptionSheet, type Option } from "../ui/OptionSheet";
import { Photo } from "../ui/Photo";
import { PlaceSearch } from "../ui/PlaceSearch";
import { CasinoCard } from "./CasinoCard";
import { applyFilters, DEFAULT_FILTERS, hasActiveFilters, type DealFilters, type SortKey, type TypeFilter } from "./filters";
import { HowItWorks } from "./HowItWorks";

// The map bundle is only loaded when someone switches to the map view.
const DealsMap = dynamic(() => import("./DealsMap").then((m) => m.DealsMap), { ssr: false });

const TYPE_CHIPS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All clubs" },
  { value: "offers", label: "With sign-up offer" },
  ...(Object.keys(OFFER_TYPE_LABEL) as OfferType[]).map((t) => ({ value: t, label: OFFER_TYPE_LABEL[t] })),
];

const AREA_OPTIONS: Option<string>[] = [
  { value: "all", label: "All towns", hint: "Reno, Sparks, Verdi, Carson City, Fallon and Stateline" },
  ...TOWNS.map((t) => ({ value: t, label: t })),
];

const SORT_OPTIONS: Option<SortKey>[] = [
  { value: "recommended", label: "Offers first", hint: "Clubs with a sign-up offer, nearest first" },
  { value: "nearest", label: "Nearest", hint: "Closest first" },
  { value: "offer", label: "Biggest offer", hint: "Largest stated amount first" },
  { value: "name", label: "Name", hint: "A to Z" },
];

type View = "list" | "map";

export function DealsScreen() {
  const {
    joined, isJoined, openCasino, saved, origin, setOriginPlace, resetLocation,
  } = useApp();
  const [filters, setFilters] = useState<DealFilters>(DEFAULT_FILTERS);
  const [showJoined, setShowJoined] = useState(false);
  const [view, setView] = useState<View>("list");
  const [sheet, setSheet] = useState<"area" | "sort" | null>(null);

  const update = (patch: Partial<DealFilters>) => setFilters((f) => ({ ...f, ...patch }));

  const matching = useMemo(() => applyFilters(CASINOS, filters, origin, saved), [filters, origin, saved]);
  const visible = useMemo(
    () => (showJoined ? matching : matching.filter((r) => !joined.has(r.casino.id))),
    [matching, showJoined, joined],
  );
  const hiddenJoined = matching.length - visible.length;
  const withOffers = visible.filter((r) => hasOffer(r.casino) && !joined.has(r.casino.id)).length;
  const isDefaultOrigin = !origin.isDevice && origin.label === "downtown Reno";
  const areaLabel =
    filters.town !== "all" ? filters.town : origin.isDevice ? "Near you" : isDefaultOrigin ? "Reno area" : `Near ${origin.label}`;

  return (
    <div className="animate-fade-in">
      <header className="relative h-64 overflow-hidden bg-ink md:h-[380px]">
        <Photo src={HERO_PHOTOS.tahoe} preload sizes="100vw" className="object-[50%_12%]" />
        <div aria-hidden="true" className="scrim-hero absolute inset-0" />
        <div className="page-x relative flex h-full flex-col pt-4 pb-12 md:pt-8 md:pb-20">
          <button
            type="button"
            onClick={() => setSheet("area")}
            aria-label={`Area: ${areaLabel}. Change area or location`}
            className="glass inline-flex min-h-tap items-center gap-1.5 self-start rounded-full px-4 text-base font-semibold text-ink shadow-glass hover:bg-white"
          >
            {origin.isDevice ? (
              <LocateFixed aria-hidden="true" className="h-5 w-5" />
            ) : (
              <MapPin aria-hidden="true" className="h-5 w-5" />
            )}
            {areaLabel}
            <ChevronDown aria-hidden="true" className="h-5 w-5" />
          </button>
          <div className="mt-auto text-white">
            <h1 className="text-display font-bold md:text-hero">Sign-up deals</h1>
            <p className="mt-1 text-base text-white/90 md:mt-2 md:text-lg">
              Real players club offers around Reno, from each casino’s own site
            </p>
          </div>
        </div>
      </header>

      <div className="page-x relative z-10 -mt-7 md:-mt-9">
        <div className="glass-strong flex gap-2 rounded-panel p-2 shadow-glass ring-1 ring-black/5 md:max-w-2xl">
          <div className="relative flex-1">
            <label htmlFor="deal-search" className="sr-only">
              Search casinos or offers
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink" />
            <input
              id="deal-search"
              type="search"
              inputMode="search"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Search casinos or offers"
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              className="h-tap w-full rounded-input bg-black/5 pr-12 pl-12 text-base text-ink placeholder:text-muted focus:bg-white focus:outline-2 focus:outline-ink [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => update({ query: "" })}
                aria-label="Clear search"
                className="absolute top-0 right-0 inline-flex h-tap w-tap items-center justify-center rounded-input text-ink"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSheet("sort")}
            aria-label={`Sort: ${SORT_OPTIONS.find((o) => o.value === filters.sort)?.label}`}
            className="inline-flex h-tap w-tap shrink-0 items-center justify-center rounded-input bg-black/5 text-ink hover:bg-black/10"
          >
            <SlidersHorizontal aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="glass sticky top-0 z-20 mt-2 md:top-topbar md:mt-4">
        <div role="group" aria-label="Filters" className="page-x no-scrollbar flex gap-2 overflow-x-auto py-2">
          {TYPE_CHIPS.map((chip) => (
            <Chip key={chip.value} selected={filters.type === chip.value} onClick={() => update({ type: chip.value })}>
              {chip.label}
            </Chip>
          ))}
          <span aria-hidden="true" className="my-2 w-px shrink-0 bg-black/10" />
          <Chip selected={filters.savedOnly} onClick={() => update({ savedOnly: !filters.savedOnly })}>
            <Heart aria-hidden="true" className={`h-4 w-4 ${filters.savedOnly ? "fill-white" : ""}`} />
            Saved{saved.size ? ` (${saved.size})` : ""}
          </Chip>
        </div>
      </div>

      <HowItWorks />

      <div className="page-x mt-3 flex min-h-tap flex-wrap items-center justify-between gap-2 md:mt-5">
        <p className="text-base" aria-live="polite">
          <span className="font-semibold">{plural(visible.length, "club", "clubs")}</span>
          {withOffers > 0 && <> · {withOffers} with a sign-up offer</>}
        </p>
        <div role="group" aria-label="View" className="flex rounded-full bg-surface p-1">
          {(
            [
              ["list", "List", LayoutList],
              ["map", "Map", MapIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-base font-medium transition-colors duration-150 ${
                view === value ? "bg-ink text-white" : "text-ink hover:bg-black/5"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {(hiddenJoined > 0 || showJoined) && joined.size > 0 && (
        <p className="page-x text-base text-muted">
          {showJoined
            ? "Showing clubs you joined. "
            : `${plural(hiddenJoined, "club", "clubs")} you joined ${hiddenJoined === 1 ? "is" : "are"} hidden. `}
          <button
            type="button"
            onClick={() => setShowJoined((v) => !v)}
            className="inline-flex min-h-tap items-center font-semibold text-ink underline underline-offset-4"
          >
            {showJoined ? "Hide them" : "Show them"}
          </button>
        </p>
      )}

      {visible.length === 0 ? (
        <EmptyState
          filtered={hasActiveFilters(filters)}
          savedOnly={filters.savedOnly}
          hiddenJoined={hiddenJoined}
          onClear={() => setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }))}
          onShowJoined={() => setShowJoined(true)}
        />
      ) : view === "map" ? (
        <div className="page-x mt-2">
          <DealsMap rows={visible} origin={origin} isJoined={isJoined} onOpen={openCasino} />
        </div>
      ) : (
        <ul className="page-x mt-2 grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {visible.map(({ casino, miles }) => (
            <li key={casino.id}>
              <CasinoCard casino={casino} miles={miles} joined={isJoined(casino.id)} onOpen={openCasino} />
            </li>
          ))}
        </ul>
      )}

      <Disclaimer className="mt-4 md:mt-10" />

      <OptionSheet
        open={sheet === "area"}
        onClose={() => setSheet(null)}
        title="Location"
        options={AREA_OPTIONS}
        value={filters.town}
        onChange={(town) => update({ town })}
        header={
          <div className="mb-4">
            <PlaceSearch
              label="Measure distances from"
              labelAbove
              inline
              value={{ id: "origin", label: origin.isDevice ? "Current location" : origin.label, lat: origin.lat, lng: origin.lng }}
              onSelect={setOriginPlace}
            />
            <p className="mt-2 text-sm text-muted">
              Type a town, address or hotel, or use your current location. It stays on this device.
            </p>
            {!isDefaultOrigin && (
              <Button variant="plain" onClick={resetLocation} className="-ml-2 px-2">
                <MapPin aria-hidden="true" className="h-5 w-5" />
                Use downtown Reno again
              </Button>
            )}
            <h3 className="mt-4 text-lg font-semibold">Show clubs in</h3>
          </div>
        }
      />
      <OptionSheet
        open={sheet === "sort"}
        onClose={() => setSheet(null)}
        title="Sort clubs"
        options={SORT_OPTIONS}
        value={filters.sort}
        onChange={(sort) => update({ sort })}
      />
    </div>
  );
}

interface EmptyStateProps {
  filtered: boolean;
  savedOnly: boolean;
  hiddenJoined: number;
  onClear: () => void;
  onShowJoined: () => void;
}

function EmptyState({ filtered, savedOnly, hiddenJoined, onClear, onShowJoined }: EmptyStateProps) {
  const onlyJoined = hiddenJoined > 0;
  const title = savedOnly
    ? "No saved deals yet"
    : onlyJoined && !filtered
      ? "You’ve joined every club here"
      : "No deals match";
  const text = savedOnly
    ? "Tap the heart on any deal to keep it here."
    : onlyJoined && !filtered
      ? "Sign-up offers work once per club. Try another area, or plan a trip to reach new clubs."
      : onlyJoined
        ? `${plural(hiddenJoined, "matching club is", "matching clubs are")} hidden because you joined.`
        : "Try a different search, filter or area.";

  return (
    <div className="page-x mt-2">
      <div className="rounded-panel bg-surface px-5 py-8 text-center md:py-16">
        <h2 className="text-title font-bold">{title}</h2>
        <p className="mx-auto mt-2 max-w-72 text-base text-muted">{text}</p>
        <div className="mt-5 flex flex-col items-center gap-2">
          {filtered && <Button onClick={onClear}>{savedOnly ? "Show all deals" : "Clear filters"}</Button>}
          {onlyJoined && !savedOnly && (
            <Button variant={filtered ? "plain" : "primary"} onClick={onShowJoined}>
              Show joined clubs
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

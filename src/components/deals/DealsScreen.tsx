"use client";

import { ChevronDown, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CASINOS, OFFER_TYPE_LABEL, TOWNS } from "@/lib/data";
import { plural } from "@/lib/format";
import type { OfferType } from "@/lib/types";
import { HERO_PHOTOS } from "@/lib/images";
import { useApp } from "../AppProvider";
import { SampleNote } from "../SampleNote";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { OptionSheet, type Option } from "../ui/OptionSheet";
import { Photo } from "../ui/Photo";
import { Switch } from "../ui/Switch";
import { CasinoCard } from "./CasinoCard";
import { applyFilters, DEFAULT_FILTERS, hasActiveFilters, type DealFilters, type SortKey, type TypeFilter } from "./filters";

const TYPE_CHIPS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...(Object.keys(OFFER_TYPE_LABEL) as OfferType[]).map((t) => ({ value: t, label: OFFER_TYPE_LABEL[t] })),
];

const AREA_OPTIONS: Option<string>[] = [
  { value: "all", label: "Reno–Tahoe", hint: "All towns in the area" },
  ...TOWNS.map((t) => ({ value: t, label: t })),
];

const SORT_OPTIONS: Option<SortKey>[] = [
  { value: "nearest", label: "Nearest", hint: "Closest to downtown Reno first" },
  { value: "value", label: "Best value", hint: "Biggest offers first" },
  { value: "verified", label: "Recently verified", hint: "Freshest checks first" },
];

export function DealsScreen() {
  const { joined, isJoined, openCasino } = useApp();
  const [filters, setFilters] = useState<DealFilters>(DEFAULT_FILTERS);
  const [showJoined, setShowJoined] = useState(false);
  const [sheet, setSheet] = useState<"area" | "sort" | null>(null);

  const update = (patch: Partial<DealFilters>) => setFilters((f) => ({ ...f, ...patch }));

  const matching = useMemo(() => applyFilters(CASINOS, filters), [filters]);
  const visible = showJoined ? matching : matching.filter((r) => !joined.has(r.casino.id));
  const hiddenJoined = matching.length - visible.length;
  const areaLabel = filters.town === "all" ? "Reno–Tahoe" : filters.town;

  return (
    <div className="animate-fade-in">
      <header className="relative h-64 overflow-hidden bg-ink md:h-[380px]">
        <Photo src={HERO_PHOTOS.tahoe} preload sizes="100vw" className="object-[50%_12%]" />
        <div aria-hidden="true" className="scrim-hero absolute inset-0" />
        <div className="page-x relative flex h-full flex-col pt-4 pb-12 md:pt-8 md:pb-20">
          <button
            type="button"
            onClick={() => setSheet("area")}
            aria-label={`Area: ${areaLabel}. Change area`}
            className="glass inline-flex min-h-tap items-center gap-1.5 self-start rounded-full px-4 text-base font-semibold text-ink shadow-glass hover:bg-white"
          >
            <MapPin aria-hidden="true" className="h-5 w-5" />
            {areaLabel}
            <ChevronDown aria-hidden="true" className="h-5 w-5" />
          </button>
          <div className="mt-auto text-white">
            <h1 className="text-display font-bold md:text-hero">Sign-up deals</h1>
            <p className="mt-1 text-base text-white/90 md:mt-2 md:text-lg">
              Free play, points and perks for new members around Reno–Tahoe
            </p>
          </div>
        </div>
      </header>

      <div className="page-x relative z-10 -mt-7 md:-mt-9">
        <div className="glass-strong flex gap-2 rounded-panel p-2 shadow-glass ring-1 ring-black/5 md:max-w-2xl">
          <div className="relative flex-1">
            <label htmlFor="deal-search" className="sr-only">
              Search casinos
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink" />
            <input
              id="deal-search"
              type="search"
              inputMode="search"
              autoComplete="off"
              placeholder="Search casinos"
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
        <div role="group" aria-label="Reward type" className="page-x no-scrollbar flex gap-2 overflow-x-auto py-2">
          {TYPE_CHIPS.map((chip) => (
            <Chip key={chip.value} selected={filters.type === chip.value} onClick={() => update({ type: chip.value })}>
              {chip.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="page-x mt-2 flex min-h-tap items-center justify-between md:mt-4">
        <p className="text-base font-semibold" aria-live="polite">
          {plural(visible.length, "deal", "deals")}
        </p>
        {joined.size > 0 && (
          <Switch id="show-joined" label="Show joined" checked={showJoined} onChange={setShowJoined} />
        )}
      </div>

      {visible.length > 0 ? (
        <ul className="page-x mt-1 grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {visible.map(({ casino, miles }) => (
            <li key={casino.id}>
              <CasinoCard casino={casino} miles={miles} joined={isJoined(casino.id)} onOpen={openCasino} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          filtered={hasActiveFilters(filters)}
          hiddenJoined={hiddenJoined}
          onClear={() => setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }))}
          onShowJoined={() => setShowJoined(true)}
        />
      )}

      {!showJoined && hiddenJoined > 0 && visible.length > 0 && (
        <p className="page-x mt-4 text-base text-muted">
          {plural(hiddenJoined, "club", "clubs")} you joined {hiddenJoined === 1 ? "is" : "are"} hidden.
        </p>
      )}

      <SampleNote className="mt-4 md:mt-10" />

      <OptionSheet
        open={sheet === "area"}
        onClose={() => setSheet(null)}
        title="Choose area"
        description="Distances are measured from downtown Reno."
        options={AREA_OPTIONS}
        value={filters.town}
        onChange={(town) => update({ town })}
      />
      <OptionSheet
        open={sheet === "sort"}
        onClose={() => setSheet(null)}
        title="Sort deals"
        options={SORT_OPTIONS}
        value={filters.sort}
        onChange={(sort) => update({ sort })}
      />
    </div>
  );
}

interface EmptyStateProps {
  filtered: boolean;
  hiddenJoined: number;
  onClear: () => void;
  onShowJoined: () => void;
}

function EmptyState({ filtered, hiddenJoined, onClear, onShowJoined }: EmptyStateProps) {
  const onlyJoined = hiddenJoined > 0;
  return (
    <div className="page-x mt-2">
      <div className="rounded-panel bg-surface px-5 py-8 text-center md:py-16">
        <h2 className="text-title font-bold">
          {onlyJoined && !filtered ? "You’ve joined every club here" : "No deals match"}
        </h2>
        <p className="mx-auto mt-2 max-w-72 text-base text-muted">
          {onlyJoined && !filtered
            ? "Sign-up offers work once per club. Try another area, or plan a trip to reach new clubs."
            : onlyJoined
              ? `${plural(hiddenJoined, "matching club is", "matching clubs are")} hidden because you joined.`
              : "Try a different search, reward type or area."}
        </p>
        <div className="mt-5 flex flex-col items-center gap-2">
          {filtered && <Button onClick={onClear}>Clear filters</Button>}
          {onlyJoined && (
            <Button variant={filtered ? "plain" : "primary"} onClick={onShowJoined}>
              Show joined clubs
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

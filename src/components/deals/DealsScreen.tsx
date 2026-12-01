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
      <header className="relative h-64 overflow-hidden bg-ink">
        <Photo src={HERO_PHOTOS.tahoe} preload />
        <div aria-hidden="true" className="scrim-hero absolute inset-0" />
        <div className="relative flex h-full flex-col px-gutter pt-4 pb-12">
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
            <h1 className="text-display font-bold">Sign-up deals</h1>
            <p className="mt-1 text-base text-white/90">Free play, points and perks for new members</p>
          </div>
        </div>
      </header>

      <div className="relative z-10 -mt-7 px-gutter">
        <div className="glass-strong flex gap-2 rounded-panel p-2 shadow-glass ring-1 ring-black/5">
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

      <div
        role="group"
        aria-label="Reward type"
        className="glass no-scrollbar sticky top-0 z-20 mt-2 flex gap-2 overflow-x-auto px-gutter py-2"
      >
        {TYPE_CHIPS.map((chip) => (
          <Chip key={chip.value} selected={filters.type === chip.value} onClick={() => update({ type: chip.value })}>
            {chip.label}
          </Chip>
        ))}
      </div>

      <div className="mt-2 flex min-h-tap items-center justify-between px-gutter">
        <p className="text-base font-semibold" aria-live="polite">
          {plural(visible.length, "deal", "deals")}
        </p>
        {joined.size > 0 && (
          <Switch id="show-joined" label="Show joined" checked={showJoined} onChange={setShowJoined} />
        )}
      </div>

      {visible.length > 0 ? (
        <ul className="mt-1 flex flex-col gap-4 px-gutter">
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
        <p className="mt-4 px-gutter text-base text-muted">
          {plural(hiddenJoined, "club", "clubs")} you joined {hiddenJoined === 1 ? "is" : "are"} hidden.
        </p>
      )}

      <SampleNote className="mt-4" />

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
    <div className="mx-gutter mt-2 rounded-panel bg-surface px-5 py-8 text-center">
      <h2 className="text-title font-bold">{onlyJoined && !filtered ? "You’ve joined every club here" : "No deals match"}</h2>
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
  );
}

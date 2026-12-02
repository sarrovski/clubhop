"use client";

import { Building2, LoaderCircle, LocateFixed, MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { currentPlace, localMatches, searchPlaces } from "@/lib/geocode";
import type { Place } from "@/lib/types";

interface PlaceSearchProps {
  /** Visible label, e.g. "From". */
  label: string;
  value: Place | null;
  onSelect: (place: Place) => void;
  placeholder?: string;
  /** Small marker before the label (trip start/end symbols). */
  marker?: React.ReactNode;
  /** Render suggestions in the page flow (inside sheets) instead of a floating panel. */
  inline?: boolean;
  /** Show the label above the field instead of inside it. */
  labelAbove?: boolean;
}

type Option = { kind: "current" } | { kind: "place"; place: Place; source: "local" | "remote" };

const DEBOUNCE_MS = 250;

/**
 * Location field you can type into: an ARIA combobox with "Current location", instant
 * matches (towns, casinos) and address search. Arrow keys move, Enter picks, Escape closes.
 */
export function PlaceSearch({ label, value, onSelect, placeholder = "City, address or casino", marker, inline, labelAbove }: PlaceSearchProps) {
  const id = useId();
  const inputId = `${id}-input`;
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const [remote, setRemote] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  const typed = open && text !== (value?.label ?? "");
  const query = typed ? text.trim() : "";

  // Show the chosen place when it changes from outside (swap, restore).
  useEffect(() => {
    if (!open) setText(value?.label ?? "");
  }, [value, open]);

  // Address search, debounced and cancelled when the text changes.
  useEffect(() => {
    if (query.length < 2) {
      setRemote([]);
      setLoading(false);
      setMessage(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      searchPlaces(query, controller.signal)
        .then((places) => {
          setRemote(places);
          setMessage(places.length ? null : "No places found. Try a city or a full address.");
        })
        .catch(() => {
          if (!controller.signal.aborted) setMessage("Address search isn’t available right now. Pick a suggestion.");
        })
        .finally(() => !controller.signal.aborted && setLoading(false));
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [query]);

  const local = localMatches(query);
  const localLabels = new Set(local.map((p) => p.label));
  const options: Option[] = [
    { kind: "current" },
    ...local.map((place) => ({ kind: "place" as const, place, source: "local" as const })),
    ...remote.filter((p) => !localLabels.has(p.label)).map((place) => ({ kind: "place" as const, place, source: "remote" as const })),
  ];

  const close = () => {
    setOpen(false);
    setText(value?.label ?? "");
    setActive(0);
  };

  const choose = async (opt: Option | undefined) => {
    if (!opt) return;
    if (opt.kind === "place") {
      onSelect(opt.place);
      setText(opt.place.label);
      setOpen(false);
      setMessage(null);
      inputRef.current?.blur();
      return;
    }
    setLocating(true);
    setMessage(null);
    try {
      const place = await currentPlace();
      onSelect(place);
      setText(place.label);
      setOpen(false);
      inputRef.current?.blur();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Couldn’t get your location.");
    } finally {
      setLocating(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      // With typed text, Enter picks the highlighted place (skipping "Current location" by default).
      void choose(options[typed && active === 0 && options.length > 1 ? 1 : active]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  };

  const activeId = open ? `${id}-opt-${active}` : undefined;

  const list = open && (
    <div
      className={
        inline
          ? "mt-2 overflow-hidden rounded-input bg-white ring-1 ring-black/10"
          : "glass-strong absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-input shadow-glass ring-1 ring-black/10"
      }
    >
      <ul id={listId} role="listbox" aria-label={`${label} suggestions`} className="max-h-72 overflow-y-auto py-1">
        {options.map((opt, i) => {
          const selected = i === active;
          const optionId = `${id}-opt-${i}`;
          const Icon = opt.kind === "current" ? LocateFixed : opt.place.id.startsWith("casino:") ? Building2 : MapPin;
          return (
            <li
              key={opt.kind === "current" ? "current" : `${opt.source}-${opt.place.id}`}
              id={optionId}
              role="option"
              aria-selected={selected}
              // Keep focus in the input while clicking.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void choose(opt)}
              onMouseEnter={() => setActive(i)}
              className={`flex min-h-tap cursor-pointer items-center gap-3 px-4 py-2 text-base ${selected ? "bg-black/5" : ""}`}
            >
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className={opt.kind === "current" ? "font-semibold" : ""}>
                {opt.kind === "current" ? (locating ? "Finding you…" : "Current location") : opt.place.label}
              </span>
            </li>
          );
        })}
      </ul>
      {(loading || message) && (
        <p role="status" className="flex items-center gap-2 border-t border-black/5 px-4 py-2 text-sm text-muted">
          {loading && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
          {loading ? "Searching addresses…" : message}
        </p>
      )}
    </div>
  );

  return (
    <div className="relative">
      {labelAbove && (
        <label htmlFor={inputId} className="mb-1.5 block text-base font-semibold">
          {label}
        </label>
      )}
      <div className="relative flex h-tap items-center rounded-input bg-black/5 focus-within:bg-white focus-within:outline-2 focus-within:outline-ink">
        {marker ?? <Search aria-hidden="true" className="ml-4 h-5 w-5 shrink-0" />}
        {!labelAbove && (
          <label htmlFor={inputId} className="w-12 shrink-0 pl-3 text-sm text-muted">
            {label}
          </label>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={Boolean(open)}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={placeholder}
          value={text}
          onFocus={(e) => {
            setOpen(true);
            setActive(0);
            e.currentTarget.select();
          }}
          onBlur={close}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className={`h-full min-w-0 flex-1 bg-transparent text-base font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted ${labelAbove ? "pl-3" : "pl-2"} ${open && text ? "pr-12" : "pr-3"} text-ellipsis`}
        />
        {open && text && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setText("");
              setActive(0);
              inputRef.current?.focus();
            }}
            className="absolute right-0 inline-flex h-tap w-tap items-center justify-center rounded-input text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
      </div>
      {list}
    </div>
  );
}

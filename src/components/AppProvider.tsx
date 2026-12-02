"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getCasino, HOME_POINT } from "@/lib/data";
import { shortLabel } from "@/lib/geocode";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";
import type { Origin, Place } from "@/lib/types";
import { useToast } from "./Toaster";

type AgeStatus = "unknown" | "confirmed" | "denied";
type LocationStatus = "idle" | "locating" | "denied";

interface AppState {
  hydrated: boolean;
  age: AgeStatus;
  confirmAge: (isAdult: boolean) => void;

  joined: ReadonlySet<string>;
  isJoined: (id: string) => boolean;
  setJoined: (id: string, value: boolean) => void;

  saved: ReadonlySet<string>;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;

  /** Where distances are measured from: downtown Reno, the device, or a place the user typed. */
  origin: Origin;
  locationStatus: LocationStatus;
  /** Measure from a chosen place ("current" = the device). */
  setOriginPlace: (place: Place) => void;
  resetLocation: () => void;

  /** Casino shown in the detail sheet; mirrored in the URL as ?casino=id. */
  openCasinoId: string | null;
  openCasino: (id: string) => void;
  closeCasino: () => void;
}

const AppContext = createContext<AppState | null>(null);

function casinoFromUrl(): string | null {
  const id = new URLSearchParams(window.location.search).get("casino");
  return id && getCasino(id) ? id : null;
}

function urlWithCasino(id: string | null): string {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("casino", id);
  else url.searchParams.delete("casino");
  return url.pathname + url.search + url.hash;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [hydrated, setHydrated] = useState(false);
  const [age, setAge] = useState<AgeStatus>("unknown");
  const [joined, setJoinedState] = useState<Set<string>>(new Set());
  const [saved, setSavedState] = useState<Set<string>>(new Set());
  const [origin, setOrigin] = useState<Origin>(HOME_POINT);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [openCasinoId, setOpenCasinoId] = useState<string | null>(null);
  /** True when we pushed the ?casino entry ourselves, so closing can go back instead. */
  const pushedRef = useRef(false);

  const locate = useCallback(
    (silent: boolean) => {
      if (!("geolocation" in navigator)) {
        if (!silent) toast("Location isn’t available in this browser.");
        return;
      }
      setLocationStatus("locating");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setOrigin({ label: "you", lat: pos.coords.latitude, lng: pos.coords.longitude, isDevice: true });
          setLocationStatus("idle");
          writeJson(STORAGE_KEYS.useLocation, true);
          if (!silent) toast("Distances now start from your location.");
        },
        () => {
          setLocationStatus("denied");
          writeJson(STORAGE_KEYS.useLocation, false);
          if (!silent) toast("Couldn’t get your location. Using downtown Reno.");
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
      );
    },
    [toast],
  );

  useEffect(() => {
    // Read persisted state once, after hydration, so server and client markup match.
    if (readJson<boolean>(STORAGE_KEYS.age, false)) setAge("confirmed");
    setJoinedState(new Set(readJson<string[]>(STORAGE_KEYS.joined, [])));
    setSavedState(new Set(readJson<string[]>(STORAGE_KEYS.saved, [])));
    const storedOrigin = readJson<Origin | null>(STORAGE_KEYS.origin, null);
    if (storedOrigin && !storedOrigin.isDevice) setOrigin(storedOrigin);
    setOpenCasinoId(casinoFromUrl());
    setHydrated(true);

    // Re-use the device location only if the user opted in and the browser still allows it.
    if (readJson<boolean>(STORAGE_KEYS.useLocation, false) && navigator.permissions) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((p) => p.state === "granted" && locate(true))
        .catch(() => {});
    }

    const onPop = () => {
      pushedRef.current = false;
      setOpenCasinoId(casinoFromUrl());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [locate]);

  const openCasino = useCallback((id: string) => {
    if (casinoFromUrl() !== id) {
      window.history.pushState(null, "", urlWithCasino(id));
      pushedRef.current = true;
    }
    setOpenCasinoId(id);
  }, []);

  const closeCasino = useCallback(() => {
    setOpenCasinoId(null);
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();
    } else if (casinoFromUrl()) {
      // Opened from a shared link: drop the param without leaving the page.
      window.history.replaceState(null, "", urlWithCasino(null));
    }
  }, []);

  const confirmAge = useCallback((isAdult: boolean) => {
    setAge(isAdult ? "confirmed" : "denied");
    if (isAdult) writeJson(STORAGE_KEYS.age, true);
  }, []);

  const updateJoined = useCallback((id: string, value: boolean) => {
    setJoinedState((prev) => {
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      writeJson(STORAGE_KEYS.joined, Array.from(next));
      return next;
    });
  }, []);

  const setJoined = useCallback(
    (id: string, value: boolean) => {
      updateJoined(id, value);
      const name = getCasino(id)?.name ?? "Club";
      toast(value ? `${name} marked as joined` : `${name} is no longer marked as joined`, {
        label: "Undo",
        onAction: () => updateJoined(id, !value),
      });
    },
    [toast, updateJoined],
  );

  const toggleSaved = useCallback(
    (id: string) => {
      const wasSaved = saved.has(id);
      const next = new Set(saved);
      if (wasSaved) next.delete(id);
      else next.add(id);
      setSavedState(next);
      writeJson(STORAGE_KEYS.saved, Array.from(next));
      toast(wasSaved ? "Removed from saved deals" : "Deal saved. Find it with the Saved filter.");
    },
    [saved, toast],
  );

  const resetLocation = useCallback(() => {
    setOrigin(HOME_POINT);
    setLocationStatus("idle");
    writeJson(STORAGE_KEYS.useLocation, false);
    writeJson(STORAGE_KEYS.origin, null);
  }, []);

  const setOriginPlace = useCallback(
    (place: Place) => {
      if (place.id === "current") {
        setOrigin({ label: "you", lat: place.lat, lng: place.lng, isDevice: true });
        writeJson(STORAGE_KEYS.useLocation, true);
        writeJson(STORAGE_KEYS.origin, null);
        toast("Distances now start from your location.");
        return;
      }
      const next: Origin = { label: shortLabel(place), lat: place.lat, lng: place.lng, isDevice: false };
      setOrigin(next);
      writeJson(STORAGE_KEYS.useLocation, false);
      writeJson(STORAGE_KEYS.origin, next);
      toast(`Distances now start from ${next.label}.`);
    },
    [toast],
  );

  const value = useMemo<AppState>(
    () => ({
      hydrated,
      age,
      confirmAge,
      joined,
      isJoined: (id) => joined.has(id),
      setJoined,
      saved,
      isSaved: (id) => saved.has(id),
      toggleSaved,
      origin,
      locationStatus,
      setOriginPlace,
      resetLocation,
      openCasinoId,
      openCasino,
      closeCasino,
    }),
    [
      hydrated, age, confirmAge, joined, setJoined, saved, toggleSaved,
      origin, locationStatus, setOriginPlace, resetLocation, openCasinoId, openCasino, closeCasino,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

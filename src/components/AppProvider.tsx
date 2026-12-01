"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";

type AgeStatus = "unknown" | "confirmed" | "denied";

interface AppState {
  hydrated: boolean;
  age: AgeStatus;
  confirmAge: (isAdult: boolean) => void;
  joined: ReadonlySet<string>;
  isJoined: (id: string) => boolean;
  setJoined: (id: string, value: boolean) => void;
  /** Casino shown in the detail sheet, if any. */
  openCasinoId: string | null;
  openCasino: (id: string) => void;
  closeCasino: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [age, setAge] = useState<AgeStatus>("unknown");
  const [joined, setJoinedState] = useState<Set<string>>(new Set());
  const [openCasinoId, setOpenCasinoId] = useState<string | null>(null);

  useEffect(() => {
    // Read persisted state once, after hydration, so server and client markup match.
    if (readJson<boolean>(STORAGE_KEYS.age, false)) setAge("confirmed");
    setJoinedState(new Set(readJson<string[]>(STORAGE_KEYS.joined, [])));
    setHydrated(true);
  }, []);

  const confirmAge = useCallback((isAdult: boolean) => {
    setAge(isAdult ? "confirmed" : "denied");
    if (isAdult) writeJson(STORAGE_KEYS.age, true);
  }, []);

  const setJoined = useCallback((id: string, value: boolean) => {
    setJoinedState((prev) => {
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      writeJson(STORAGE_KEYS.joined, Array.from(next));
      return next;
    });
  }, []);

  const value = useMemo<AppState>(
    () => ({
      hydrated,
      age,
      confirmAge,
      joined,
      isJoined: (id) => joined.has(id),
      setJoined,
      openCasinoId,
      openCasino: setOpenCasinoId,
      closeCasino: () => setOpenCasinoId(null),
    }),
    [hydrated, age, confirmAge, joined, setJoined, openCasinoId],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

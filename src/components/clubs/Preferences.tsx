"use client";

import { Cake, ChevronDown, LocateFixed, MapPin, RotateCcw } from "lucide-react";
import { useState } from "react";
import { MONTHS } from "@/lib/data";
import { STORAGE_KEYS } from "@/lib/storage";
import { useApp } from "../AppProvider";
import { Button } from "../ui/Button";

/** Personal settings, all stored only on this device. */
export function Preferences() {
  const { birthMonth, setBirthMonth, origin, locationStatus, locateMe, resetLocation } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const resetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    try {
      Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* storage unavailable: nothing stored */
    }
    window.location.assign("/");
  };

  return (
    <section aria-labelledby="prefs-heading" className="page-x mt-8 md:mt-10">
      <h2 id="prefs-heading" className="text-title font-bold">
        Your preferences
      </h2>
      <p className="mt-1 text-base text-muted">Saved only on this device. ClubHop has no accounts.</p>

      <div className="mt-3 grid gap-3 md:grid-cols-2 md:gap-4">
        <div className="rounded-panel bg-surface p-4">
          <label htmlFor="birth-month" className="flex items-center gap-2 text-base font-semibold">
            <Cake aria-hidden="true" className="h-5 w-5" />
            Birthday month
          </label>
          <p id="birth-month-hint" className="mt-1 text-base text-muted">
            We’ll tell you when birthday offers are ready to claim.
          </p>
          <div className="relative mt-3">
            <select
              id="birth-month"
              aria-describedby="birth-month-hint"
              value={birthMonth ?? ""}
              onChange={(e) => setBirthMonth(e.target.value === "" ? null : Number(e.target.value))}
              className="h-tap w-full appearance-none rounded-input bg-white pr-10 pl-4 text-base font-medium text-ink ring-1 ring-black/10 focus:outline-2 focus:outline-ink"
            >
              <option value="">Not set</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2" />
          </div>
        </div>

        <div className="rounded-panel bg-surface p-4">
          <p className="flex items-center gap-2 text-base font-semibold">
            {origin.isDevice ? (
              <LocateFixed aria-hidden="true" className="h-5 w-5" />
            ) : (
              <MapPin aria-hidden="true" className="h-5 w-5" />
            )}
            Distances
          </p>
          <p className="mt-1 text-base text-muted">
            {origin.isDevice
              ? "Measured from your location. It stays on this device."
              : "Measured from downtown Reno. Share your location for real distances."}
          </p>
          <div className="mt-3">
            {origin.isDevice ? (
              <Button variant="outline" block onClick={resetLocation}>
                Use downtown Reno instead
              </Button>
            ) : (
              <Button block onClick={locateMe} disabled={locationStatus === "locating"}>
                {locationStatus === "locating" ? "Finding you…" : "Use my location"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={resetAll}
        onBlur={() => setConfirmReset(false)}
        className="-ml-2 mt-3 inline-flex min-h-tap items-center gap-2 rounded-input px-2 text-base font-medium text-ink underline underline-offset-4 hover:bg-surface"
      >
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        {confirmReset ? "Tap again to erase everything ClubHop saved here" : "Reset ClubHop on this device"}
      </button>
    </section>
  );
}

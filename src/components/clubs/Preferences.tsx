"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { STORAGE_KEYS } from "@/lib/storage";
import { useApp } from "../AppProvider";
import { Button } from "../ui/Button";
import { PlaceSearch } from "../ui/PlaceSearch";

/** Personal settings, all stored only on this device. */
export function Preferences() {
  const { origin, setOriginPlace, resetLocation } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const isDefault = !origin.isDevice && origin.label === "downtown Reno";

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

      <div className="mt-3 rounded-panel bg-surface p-4 md:max-w-xl">
        <PlaceSearch
          label="Measure distances from"
          labelAbove
          inline
          value={{ id: "origin", label: origin.isDevice ? "Current location" : origin.label, lat: origin.lat, lng: origin.lng }}
          onSelect={setOriginPlace}
        />
        <p className="mt-2 text-base text-muted">
          Type a town, address or hotel, or use your current location. It stays on this device.
        </p>
        {!isDefault && (
          <Button variant="outline" onClick={resetLocation} className="mt-3">
            Use downtown Reno again
          </Button>
        )}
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

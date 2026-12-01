"use client";

import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Explains what still works when the connection drops. */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <div role="status" className="sticky top-0 z-50 bg-ink px-gutter py-2 text-center text-sm font-medium text-white md:top-topbar">
      <WifiOff aria-hidden="true" className="mr-2 inline h-4 w-4 align-[-2px]" />
      You’re offline. Deals and codes still work; maps and directions need a connection.
    </div>
  );
}

"use client";

import { useApp } from "./AppProvider";
import { AgeGate } from "./AgeGate";
import { BottomNav } from "./BottomNav";
import { CasinoSheet } from "./casino/CasinoSheet";

/** Phone-width column, centered on desktop. Handles the age gate, tabs and the shared detail sheet. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { hydrated, age } = useApp();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-app bg-white sm:border-x sm:border-line">
      {!hydrated ? (
        <div className="min-h-dvh" aria-busy="true" />
      ) : age !== "confirmed" ? (
        <AgeGate />
      ) : (
        <>
          <main className="pb-[calc(var(--spacing-nav-clear)+env(safe-area-inset-bottom))]">{children}</main>
          <BottomNav />
          <CasinoSheet />
        </>
      )}
    </div>
  );
}

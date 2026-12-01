"use client";

import { useApp } from "./AppProvider";
import { AgeGate } from "./AgeGate";
import { BottomNav } from "./BottomNav";
import { OfflineBanner } from "./OfflineBanner";
import { TopNav } from "./TopNav";
import { CasinoSheet } from "./casino/CasinoSheet";

/** Phone-width column on phones; full-width web layout from 768px (top bar instead of bottom tabs). Handles the age gate, tabs and the shared detail sheet. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { hydrated, age } = useApp();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-app bg-white sm:border-x sm:border-line md:max-w-none md:border-x-0">
      {!hydrated ? (
        <div className="min-h-dvh" aria-busy="true" />
      ) : age !== "confirmed" ? (
        <AgeGate />
      ) : (
        <>
          <TopNav />
          <OfflineBanner />
          <main className="pb-[calc(var(--spacing-nav-clear)+env(safe-area-inset-bottom))] md:pb-0">{children}</main>
          <BottomNav />
          <CasinoSheet />
        </>
      )}
    </div>
  );
}

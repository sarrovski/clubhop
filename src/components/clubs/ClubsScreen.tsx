"use client";

import { ChevronRight } from "lucide-react";
import { CASINOS } from "@/lib/data";
import { sumValues } from "@/lib/format";
import { casinoPhoto, HERO_PHOTOS } from "@/lib/images";
import { useApp } from "../AppProvider";
import { SampleNote } from "../SampleNote";
import { Preferences } from "./Preferences";
import { Checkbox } from "../ui/Checkbox";
import { Photo } from "../ui/Photo";

export function ClubsScreen() {
  const { joined, isJoined, setJoined, openCasino } = useApp();
  const remaining = CASINOS.filter((c) => !joined.has(c.id));
  const freePlayLeft = sumValues(remaining).freePlay;
  const sorted = [...CASINOS].sort((a, b) => a.town.localeCompare(b.town) || a.name.localeCompare(b.name));

  return (
    <div className="animate-fade-in">
      <header className="relative h-60 overflow-hidden bg-ink md:h-[320px]">
        <Photo src={HERO_PHOTOS.valley} preload sizes="100vw" />
        <div aria-hidden="true" className="scrim-hero absolute inset-0" />
        <div className="page-x relative flex h-full flex-col justify-end pb-16 text-white md:pb-20">
          <h1 className="text-display font-bold md:text-hero">My clubs</h1>
          <p className="mt-1 text-base text-white/90 md:text-lg">Sign-up offers work once per club.</p>
        </div>
      </header>

      <dl className="page-x relative z-10 -mt-12 grid grid-cols-2 gap-3 md:grid-cols-[repeat(2,minmax(0,18rem))] md:gap-4">
        <div className="glass-strong rounded-panel p-4 shadow-glass ring-1 ring-black/5">
          <dt className="text-base text-muted">Clubs joined</dt>
          <dd className="mt-1 text-display font-bold tabular-nums">
            {joined.size}
            <span className="text-base font-medium text-muted"> of {CASINOS.length}</span>
          </dd>
        </div>
        <div className="glass-strong rounded-panel p-4 shadow-glass ring-1 ring-black/5">
          <dt className="text-base text-muted">Offers left</dt>
          <dd className="mt-1 text-display font-bold tabular-nums">{remaining.length}</dd>
          <dd className="text-xl leading-6 font-bold text-money">${freePlayLeft} free play</dd>
        </div>
      </dl>

      <p className="page-x mt-5 text-base text-muted">
        Mark the clubs you’ve joined and we’ll hide offers you can’t use again.
      </p>

      <h2 className="page-x mt-6 text-title font-bold md:mt-10">All clubs</h2>
      <ul className="page-x mt-2 divide-y divide-line md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0">
        {sorted.map((c) => {
          const isMember = isJoined(c.id);
          return (
            <li key={c.id} className="flex items-center gap-2 py-3 md:border-b md:border-line">
              <button
                type="button"
                onClick={() => openCasino(c.id)}
                className="-ml-2 flex min-h-tap min-w-0 flex-1 items-center gap-3 rounded-input px-2 py-1 text-left hover:bg-surface"
              >
                <span aria-hidden="true" className="relative h-14 w-14 shrink-0 overflow-hidden rounded-input bg-surface">
                  <Photo src={casinoPhoto(c.id)} sizes="56px" className={isMember ? "grayscale" : ""} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base leading-6 font-semibold">{c.name}</span>
                  <span className="block text-sm text-muted">
                    {isMember ? (
                      `${c.town} · Member · sign-up offer used`
                    ) : (
                      <>
                        {c.town} · <span className="font-semibold text-money">{c.offerLabel}</span>
                      </>
                    )}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
              </button>
              <Checkbox
                id={`joined-${c.id}`}
                label="Joined"
                checked={isMember}
                describedBy={`club-name-${c.id}`}
                onChange={(v) => setJoined(c.id, v)}
              />
              <span id={`club-name-${c.id}`} className="sr-only">
                {c.name}
              </span>
            </li>
          );
        })}
      </ul>

      <Preferences />

      <SampleNote className="mt-4 md:mt-10" />
    </div>
  );
}

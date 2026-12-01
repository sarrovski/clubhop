"use client";

import { ChevronRight } from "lucide-react";
import { CASINOS } from "@/lib/data";
import { sumValues } from "@/lib/format";
import { useApp } from "../AppProvider";
import { SampleNote } from "../SampleNote";
import { Checkbox } from "../ui/Checkbox";

export function ClubsScreen() {
  const { joined, isJoined, setJoined, openCasino } = useApp();
  const remaining = CASINOS.filter((c) => !joined.has(c.id));
  const freePlayLeft = sumValues(remaining).freePlay;
  const sorted = [...CASINOS].sort((a, b) => a.town.localeCompare(b.town) || a.name.localeCompare(b.name));

  return (
    <div className="animate-fade-in">
      <header className="px-gutter pt-6">
        <h1 className="text-display font-bold">My clubs</h1>
        <p className="mt-2 text-base text-muted">
          Sign-up offers work once per club. Mark the clubs you’ve joined and we’ll hide offers you can’t use.
        </p>
      </header>

      <dl className="mt-5 grid grid-cols-2 gap-3 px-gutter">
        <div className="rounded-card bg-surface p-4">
          <dt className="text-base text-muted">Clubs joined</dt>
          <dd className="mt-1 text-display font-bold tabular-nums">
            {joined.size}
            <span className="text-base font-medium text-muted"> of {CASINOS.length}</span>
          </dd>
        </div>
        <div className="rounded-card bg-surface p-4">
          <dt className="text-base text-muted">Offers left</dt>
          <dd className="mt-1 text-display font-bold tabular-nums">{remaining.length}</dd>
          <dd className="text-base font-semibold text-money">${freePlayLeft} free play</dd>
        </div>
      </dl>

      <h2 className="mt-8 px-gutter text-title font-bold">All clubs</h2>
      <ul className="mt-2 divide-y divide-line px-gutter">
        {sorted.map((c) => {
          const isMember = isJoined(c.id);
          const statusId = `club-status-${c.id}`;
          return (
            <li key={c.id} className="flex items-center gap-2 py-3">
              <button
                type="button"
                onClick={() => openCasino(c.id)}
                className="-ml-2 flex min-h-tap min-w-0 flex-1 items-center gap-2 rounded-input px-2 py-1 text-left hover:bg-surface"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold">{c.name}</span>
                  <span id={statusId} className="block text-sm text-muted">
                    {isMember ? (
                      `${c.town} · Member · sign-up offer used`
                    ) : (
                      <>
                        {c.town} · <span className="font-semibold text-money">{c.offerLabel}</span> available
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

      <SampleNote className="mt-4" />
    </div>
  );
}

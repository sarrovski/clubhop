"use client";

import { useEffect, useRef } from "react";
import { HERO_PHOTOS } from "@/lib/images";
import { useApp } from "./AppProvider";
import { Button } from "./ui/Button";
import { Photo } from "./ui/Photo";

export function AgeGate() {
  const { age, confirmAge } = useApp();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const denied = age === "denied";

  useEffect(() => {
    headingRef.current?.focus();
  }, [age]);

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-ink">
      <Photo src={HERO_PHOTOS.valley} preload sizes="100vw" className={denied ? "grayscale" : ""} />
      <div aria-hidden="true" className="scrim-hero absolute inset-0" />

      <div className="page-x relative pt-[max(20px,env(safe-area-inset-top))] md:pt-8">
        <p className="glass inline-flex h-10 items-center rounded-full px-4 text-base font-bold tracking-tight text-ink">
          ClubHop
        </p>
      </div>

      <div className="relative mt-auto px-3 pb-[max(12px,env(safe-area-inset-bottom))] md:my-auto md:pb-0">
        <div className="glass-strong rounded-panel p-5 shadow-glass ring-1 ring-glass-edge md:mx-auto md:max-w-[480px] md:p-8">
          {denied ? (
            <>
              <h1 ref={headingRef} tabIndex={-1} className="text-headline font-bold outline-none">
                Sorry, ClubHop is for adults 21 and older
              </h1>
              <p className="mt-3 text-base text-muted">
                Casino players clubs in Nevada and California only accept members who are 21 or older. Thanks for
                being honest with us.
              </p>
              <p className="mt-4 text-base text-muted">
                If gambling is causing problems for you or someone you know, free and confidential help is available
                24/7 at{" "}
                <a href="tel:18004262537" className="font-semibold text-ink underline underline-offset-4">
                  1-800-GAMBLER
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <p className="text-base font-medium text-muted">Players club deals around Reno–Tahoe</p>
              <h1 ref={headingRef} tabIndex={-1} className="mt-1 text-display font-bold outline-none">
                Are you 21 or older?
              </h1>
              <p className="mt-3 text-base text-muted">
                ClubHop shows casino players club offers. You must be of legal gambling age to use it.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <Button block onClick={() => confirmAge(true)}>
                  Yes, I’m 21 or older
                </Button>
                <Button block variant="tinted" onClick={() => confirmAge(false)}>
                  No
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useApp } from "./AppProvider";
import { Button } from "./ui/Button";

export function AgeGate() {
  const { age, confirmAge } = useApp();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [age]);

  if (age === "denied") {
    return (
      <main className="flex min-h-dvh flex-col px-gutter pt-16 pb-8">
        <p className="text-base font-bold tracking-tight">ClubHop</p>
        <div className="mt-auto mb-auto">
          <h1 ref={headingRef} tabIndex={-1} className="text-display font-bold outline-none">
            Sorry, ClubHop is for adults 21 and older
          </h1>
          <p className="mt-4 text-base text-muted">
            Casino players clubs in Nevada and California only accept members who are 21 or older. Thanks for being
            honest with us.
          </p>
          <p className="mt-6 text-base text-muted">
            If gambling is causing problems for you or someone you know, free and confidential help is available
            24/7 at{" "}
            <a href="tel:18004262537" className="font-semibold text-ink underline underline-offset-4">
              1-800-GAMBLER
            </a>
            .
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col px-gutter pt-16 pb-[max(24px,env(safe-area-inset-bottom))]">
      <p className="text-base font-bold tracking-tight">ClubHop</p>
      <div className="mt-auto">
        <h1 ref={headingRef} tabIndex={-1} className="text-display font-bold outline-none">
          Are you 21 or older?
        </h1>
        <p className="mt-3 text-base text-muted">
          ClubHop shows casino players club offers. You must be of legal gambling age to use it.
        </p>
      </div>
      <div className="mt-10 flex flex-col gap-3">
        <Button block onClick={() => confirmAge(true)}>
          Yes, I’m 21 or older
        </Button>
        <Button block variant="secondary" onClick={() => confirmAge(false)}>
          No
        </Button>
      </div>
    </main>
  );
}

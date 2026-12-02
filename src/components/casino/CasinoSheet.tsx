"use client";

import { useEffect, useState } from "react";
import { getCasino, OFFER_TYPE_LABEL } from "@/lib/data";
import { casinoPhoto } from "@/lib/images";
import type { Casino } from "@/lib/types";
import { useApp } from "../AppProvider";
import { BottomSheet } from "../ui/BottomSheet";
import { Button } from "../ui/Button";
import { Photo } from "../ui/Photo";
import { CasinoInfo } from "./CasinoInfo";
import { ClaimView } from "./ClaimView";
import { ReportForm, REPORT_FORM_ID } from "./ReportForm";

type View = "info" | "claim" | "report" | "reported";

const TITLES: Record<Exclude<View, "info">, string> = {
  claim: "How to join",
  report: "Report a change",
  reported: "Thanks for the heads-up",
};

/** One shared detail sheet, opened from any tab via useApp().openCasino(id). */
export function CasinoSheet() {
  const { openCasinoId, closeCasino, isJoined, setJoined } = useApp();
  const [view, setView] = useState<View>("info");
  // Keep the last casino around while the sheet animates out.
  const [casino, setCasino] = useState<Casino | undefined>(undefined);

  useEffect(() => {
    if (openCasinoId) {
      setCasino(getCasino(openCasinoId));
      setView("info");
    }
  }, [openCasinoId]);

  if (!casino) return null;
  const joined = isJoined(casino.id);

  const footer: Record<View, React.ReactNode> = {
    info: joined ? (
      <Button block variant="secondary" onClick={() => setJoined(casino.id, false)}>
        I haven’t joined this club
      </Button>
    ) : (
      <Button block onClick={() => setView("claim")}>
        How to join
      </Button>
    ),
    claim: (
      <Button block onClick={closeCasino}>
        Done
      </Button>
    ),
    report: (
      <Button block type="submit" form={REPORT_FORM_ID}>
        Send report
      </Button>
    ),
    reported: (
      <Button block onClick={() => setView("info")}>
        Back to {casino.name}
      </Button>
    ),
  };

  return (
    <BottomSheet
      open={Boolean(openCasinoId)}
      onClose={closeCasino}
      title={view === "info" ? casino.name : TITLES[view]}
      footer={footer[view]}
      media={
        view === "info" ? (
          <div className="relative aspect-[16/7] bg-surface">
            <Photo src={casinoPhoto(casino.id)} className={joined ? "grayscale" : ""} />
            <div aria-hidden="true" className="scrim-bottom absolute inset-0" />
            <span className="glass absolute bottom-3 left-4 rounded-full px-3 py-1 text-sm font-semibold text-ink">
              {OFFER_TYPE_LABEL[casino.offerType]}
            </span>
          </div>
        ) : undefined
      }
    >
      {view === "info" && <CasinoInfo casino={casino} joined={joined} onReport={() => setView("report")} />}
      {view === "claim" && (
        <ClaimView
          casino={casino}
          joined={joined}
          onMarkJoined={() => setJoined(casino.id, true)}
          onBack={() => setView("info")}
        />
      )}
      {view === "report" && (
        <ReportForm
          casino={casino}
          onSubmitted={() => setView("reported")}
          onBack={() => setView("info")}
        />
      )}
      {view === "reported" && (
        <p className="pt-2 text-base text-muted">
          We saved your note about {casino.name} on this device. ClubHop is a prototype, so reports aren’t sent
          anywhere yet. In the meantime, the casino’s own site has the current offer.
        </p>
      )}
    </BottomSheet>
  );
}

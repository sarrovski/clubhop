"use client";

import { ArrowLeft, Check, ExternalLink, Phone } from "lucide-react";
import { hasOffer } from "@/lib/data";
import { formatChecked, siteName } from "@/lib/format";
import type { Casino } from "@/lib/types";
import { Button, ButtonLink } from "../ui/Button";

interface ClaimViewProps {
  casino: Casino;
  joined: boolean;
  onMarkJoined: () => void;
  onBack: () => void;
}

/**
 * How to join and claim, in the casino's own terms. ClubHop has no partnership with these
 * casinos, so there is no ClubHop code: the user joins at the desk with photo ID.
 */
export function ClaimView({ casino, joined, onMarkJoined, onBack }: ClaimViewProps) {
  const offer = hasOffer(casino);
  const steps = [
    "You must be 21 or older. Bring a valid government-issued photo ID.",
    casino.howToClaim,
    offer
      ? `Ask to join ${casino.club} and for the new-member offer: “${casino.offerLabel}”.`
      : `Ask to join ${casino.club}. It’s free; ask whether there’s a new-member offer today.`,
    "Mark the club as joined here, so ClubHop hides it next time.",
  ];

  return (
    <div className="flex flex-col">
      <p className="text-base text-muted">
        {casino.name} · {casino.address}
      </p>
      <ol className="mt-4 flex flex-col gap-4">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white"
            >
              {i + 1}
            </span>
            <span className="pt-0.5 text-base">{step}</span>
          </li>
        ))}
      </ol>

      <p className="mt-5 rounded-card bg-black/5 p-4 text-base">
        Offers change without notice. We read this one on the casino’s site ({formatChecked(casino.checkedOn).replace("Checked", "checked")}).
        The desk has the final word.
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <ButtonLink variant="tinted" block external href={casino.sourceUrl}>
          <ExternalLink aria-hidden="true" className="h-5 w-5" />
          Check the offer on {siteName(casino.sourceUrl)}
        </ButtonLink>
        {casino.phone && (
          <ButtonLink variant="tinted" block href={`tel:${casino.phone.replace(/[^\d+]/g, "")}`}>
            <Phone aria-hidden="true" className="h-5 w-5" />
            Call {casino.phone}
          </ButtonLink>
        )}
        {joined ? (
          <p className="flex min-h-tap items-center justify-center gap-2 text-base font-semibold" role="status">
            <Check aria-hidden="true" className="h-5 w-5" />
            Marked as joined
          </p>
        ) : (
          <Button variant="tinted" block onClick={onMarkJoined}>
            I joined, mark it
          </Button>
        )}
        <Button variant="plain" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          Back to {casino.name}
        </Button>
      </div>
    </div>
  );
}

import { ArrowLeft, Check } from "lucide-react";
import { signupCode } from "@/lib/code";
import type { Casino } from "@/lib/types";
import { Button } from "../ui/Button";
import { QrPlaceholder } from "./QrPlaceholder";

interface CodeViewProps {
  casino: Casino;
  joined: boolean;
  onMarkJoined: () => void;
  onBack: () => void;
}

export function CodeView({ casino, joined, onMarkJoined, onBack }: CodeViewProps) {
  const code = signupCode(casino.id);
  return (
    <div className="flex flex-col items-center text-center">
      <p className="self-stretch text-left text-base text-muted">
        Show this at the {casino.name} players club desk with a valid photo ID.
      </p>

      <div className="mt-6 w-full rounded-panel bg-white px-4 py-6 shadow-card ring-1 ring-black/5">
        <p className="text-sm font-medium text-muted">Sign-up code</p>
        <p className="mt-1 text-display font-bold tracking-wider tabular-nums" aria-label={code.split("").join(" ")}>
          {code}
        </p>
        <div className="mx-auto mt-5 w-48 rounded-input bg-white p-3 ring-1 ring-black/10">
          <QrPlaceholder seed={code} />
        </div>
        <p className="mt-4 text-base">
          <span className="font-semibold text-money">{casino.offerLabel}</span>
          {casino.extra && <span className="text-ink"> {casino.extra}</span>}
        </p>
      </div>

      <div className="mt-4 flex w-full flex-col gap-2">
        {joined ? (
          <p className="flex min-h-tap items-center justify-center gap-2 text-base font-semibold" role="status">
            <Check aria-hidden="true" className="h-5 w-5" />
            Marked as joined
          </p>
        ) : (
          <Button variant="tinted" block onClick={onMarkJoined}>
            I signed up, mark as joined
          </Button>
        )}
        <Button variant="plain" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          Back to deal
        </Button>
      </div>
    </div>
  );
}

"use client";

import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";
import type { Casino } from "@/lib/types";
import { Button } from "../ui/Button";

export const REPORT_FORM_ID = "report-deal-form";

const REASONS = [
  "The offer amount is different",
  "The offer has ended",
  "There’s a new offer we don’t show",
  "The conditions are different",
  "Something else",
] as const;

interface SavedReport {
  casinoId: string;
  reason: string;
  details: string;
  createdAt: string;
}

interface ReportFormProps {
  casino: Casino;
  onSubmitted: () => void;
  onBack: () => void;
}

export function ReportForm({ casino, onSubmitted, onBack }: ReportFormProps) {
  const [reason, setReason] = useState<string>("");
  const [details, setDetails] = useState("");
  const [showError, setShowError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setShowError(true);
      document.getElementById("reason-0")?.focus();
      return;
    }
    const reports = readJson<SavedReport[]>(STORAGE_KEYS.reports, []);
    reports.push({ casinoId: casino.id, reason, details: details.trim(), createdAt: new Date().toISOString() });
    writeJson(STORAGE_KEYS.reports, reports);
    onSubmitted();
  };

  return (
    <form id={REPORT_FORM_ID} onSubmit={submit} className="flex flex-col gap-5">
      <Button variant="plain" onClick={onBack} className="-ml-2 self-start px-2">
        <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        {casino.name}
      </Button>

      <fieldset aria-describedby={showError ? "reason-error" : undefined}>
        <legend className="text-lg font-semibold">What’s wrong?</legend>
        {showError && (
          <p id="reason-error" role="alert" className="mt-1 text-base font-semibold text-ink">
            Choose what’s wrong so we know what to check.
          </p>
        )}
        <ul className="mt-1 divide-y divide-black/10">
          {REASONS.map((r, i) => (
            <li key={r}>
              <label htmlFor={`reason-${i}`} className="flex min-h-14 items-center justify-between gap-4">
                <span className="text-base">{r}</span>
                <input
                  id={`reason-${i}`}
                  type="radio"
                  name="reason"
                  value={r}
                  checked={reason === r}
                  onChange={() => {
                    setReason(r);
                    setShowError(false);
                  }}
                  className="h-6 w-6 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-control bg-white transition-[border] duration-150 checked:border-[7px] checked:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                />
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div>
        <label htmlFor="report-details" className="text-lg font-semibold">
          Details <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="report-details"
          rows={3}
          maxLength={500}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="For example: the desk said it’s $10, not $20"
          className="mt-2 block w-full resize-none rounded-input bg-black/5 p-4 text-base text-ink placeholder:text-muted focus:bg-white focus:outline-2 focus:outline-ink"
        />
      </div>
    </form>
  );
}

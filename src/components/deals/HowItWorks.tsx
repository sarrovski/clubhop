"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { readJson, STORAGE_KEYS, writeJson } from "@/lib/storage";

const STEPS = [
  { title: "Pick a club", text: "Sign-up offers are for new members, once per club. Joining is free." },
  { title: "Join at the desk", text: "Bring a valid photo ID and ask for the new-member offer. Offers can change." },
  { title: "Mark it joined", text: "We’ll hide that club so your list shows only offers you can still get." },
];

/** First-visit explainer. Dismissal is remembered on this device. */
export function HowItWorks() {
  const [visible, setVisible] = useState(false);
  useEffect(() => setVisible(!readJson<boolean>(STORAGE_KEYS.howItWorks, false)), []);
  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    writeJson(STORAGE_KEYS.howItWorks, true);
  };

  return (
    <section aria-labelledby="how-heading" className="page-x mt-3">
      <div className="relative rounded-panel bg-surface p-4 md:p-5">
        <h2 id="how-heading" className="pr-12 text-lg font-bold">
          How players club deals work
        </h2>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss how it works"
          className="absolute top-1 right-1 inline-flex h-tap w-tap items-center justify-center rounded-full text-ink hover:bg-black/5"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
        <ol className="mt-3 grid gap-3 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white"
              >
                {i + 1}
              </span>
              <span>
                <span className="block text-base font-semibold">{step.title}</span>
                <span className="block text-base text-muted">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

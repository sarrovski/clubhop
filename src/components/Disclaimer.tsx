"use client";

import { useState } from "react";
import credits from "@data/image-credits.json";
import { LAST_CHECKED } from "@/lib/data";
import { formatChecked } from "@/lib/format";
import { BottomSheet } from "./ui/BottomSheet";

interface Credit {
  image: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
  changes: string;
}

export function Disclaimer({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <footer className={`page-x py-6 text-sm text-muted ${className}`}>
      <p className="md:max-w-3xl">
        Offers are taken from each casino’s own website ({formatChecked(LAST_CHECKED).replace("Checked", "checked")}) and can change at any
        time. Always confirm at the players club desk. ClubHop isn’t affiliated with or endorsed by these casinos. Photos
        are illustrative and don’t show these casinos.
      </p>
      <p className="mt-2">
        Must be 21+. Gambling problem? Call{" "}
        <a href="tel:18004262537" className="font-medium text-ink underline underline-offset-2">
          1-800-GAMBLER
        </a>
        .
      </p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-ml-2 mt-1 inline-flex min-h-tap items-center rounded-input px-2 font-medium text-ink underline underline-offset-2 hover:bg-surface"
      >
        Photo credits
      </button>

      <BottomSheet open={open} onClose={() => setOpen(false)} title="Photo credits">
        <p className="text-base text-muted">From Wikimedia Commons. All photos were cropped and resized.</p>
        <ul className="mt-2 divide-y divide-black/10">
          {(credits as Credit[]).map((c) => (
            <li key={c.image} className="py-3 text-base">
              <a href={c.source} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline underline-offset-2">
                {c.title}
              </a>
              <span className="block text-sm text-muted">
                {c.author} ·{" "}
                {c.licenseUrl ? (
                  <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {c.license}
                  </a>
                ) : (
                  c.license
                )}
              </span>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </footer>
  );
}

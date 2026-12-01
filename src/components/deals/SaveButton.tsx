"use client";

import { Heart } from "lucide-react";
import { useApp } from "../AppProvider";

interface SaveButtonProps {
  casinoId: string;
  casinoName: string;
  className?: string;
}

/** Glass heart toggle. Filled black when saved. */
export function SaveButton({ casinoId, casinoName, className = "" }: SaveButtonProps) {
  const { isSaved, toggleSaved } = useApp();
  const saved = isSaved(casinoId);
  return (
    <button
      type="button"
      onClick={() => toggleSaved(casinoId)}
      aria-pressed={saved}
      aria-label={`Save ${casinoName}`}
      className={`glass inline-flex h-tap w-tap items-center justify-center rounded-full text-ink shadow-glass transition-transform duration-150 hover:bg-white active:scale-90 ${className}`}
    >
      <Heart aria-hidden="true" className={`h-5 w-5 ${saved ? "fill-ink" : ""}`} strokeWidth={2} />
    </button>
  );
}

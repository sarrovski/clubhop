import { ChevronRight } from "lucide-react";
import { formatMiles } from "@/lib/format";
import { casinoPhoto } from "@/lib/images";
import { Photo } from "../ui/Photo";
import type { Stop } from "./plan";

interface StopListProps {
  stops: Stop[];
  onOpen: (id: string) => void;
}

export function StopList({ stops, onOpen }: StopListProps) {
  return (
    <ol className="divide-y divide-black/10">
      {stops.map((s, i) => (
        <li key={s.casino.id}>
          <button
            type="button"
            onClick={() => onOpen(s.casino.id)}
            className="flex min-h-16 w-full items-start gap-3 py-3 text-left"
          >
            <span aria-hidden="true" className="relative h-14 w-14 shrink-0">
              <span className="absolute inset-0 overflow-hidden rounded-input bg-surface">
                <Photo src={casinoPhoto(s.casino.id)} sizes="56px" />
              </span>
              <span className="absolute -top-1.5 -left-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-ink text-xs font-bold text-white">
                {i + 1}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="sr-only">Stop {i + 1}: </span>
              <span className="block text-base leading-6 font-semibold">{s.casino.name}</span>
              <span className="block text-base font-semibold text-money">{s.casino.offerLabel}</span>
              <span className="block text-sm text-muted">
                {s.casino.town} · {s.offRouteMiles < 0.1 ? "on route" : `${formatMiles(s.offRouteMiles)} off route`}
              </span>
            </span>
            <ChevronRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-muted" />
          </button>
        </li>
      ))}
    </ol>
  );
}

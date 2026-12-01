import { ChevronRight } from "lucide-react";
import { formatMiles } from "@/lib/format";
import type { Stop } from "./plan";

interface StopListProps {
  stops: Stop[];
  onOpen: (id: string) => void;
}

export function StopList({ stops, onOpen }: StopListProps) {
  return (
    <ol className="divide-y divide-line">
      {stops.map((s, i) => (
        <li key={s.casino.id}>
          <button
            type="button"
            onClick={() => onOpen(s.casino.id)}
            className="flex min-h-16 w-full items-start gap-3 py-3 text-left"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white"
            >
              {i + 1}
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

import type { Casino } from "./types";

/** All casinos are in Pacific time, so "open now" is computed there, wherever the viewer is. */
const TZ = "America/Los_Angeles";

export function pacificHour(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") + get("minute") / 60;
}

/** Current month (0–11) in Pacific time. */
export function pacificMonth(now: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "numeric" }).format(now)) - 1;
}

function formatHour(h: number): string {
  const hour = h % 24;
  if (hour === 0) return "midnight";
  if (hour === 12) return "noon";
  return hour < 12 ? `${hour} am` : `${hour - 12} pm`;
}

export interface DeskStatus {
  open: boolean;
  label: string;
}

export function deskStatus(c: Pick<Casino, "deskOpen" | "deskClose">, now: Date = new Date()): DeskStatus {
  if (c.deskClose - c.deskOpen >= 24) return { open: true, label: "Desk open 24 hours" };
  const h = pacificHour(now);
  const open = (h >= c.deskOpen && h < c.deskClose) || (c.deskClose > 24 && h < c.deskClose - 24);
  return open
    ? { open: true, label: `Desk open · closes ${formatHour(c.deskClose)}` }
    : { open: false, label: `Desk closed · opens ${formatHour(c.deskOpen)}` };
}

import type { ValueTotals } from "./types";

export function formatMiles(mi: number): string {
  if (mi < 0.1) return "0.1 mi";
  return `${mi < 10 ? mi.toFixed(1) : Math.round(mi)} mi`;
}

export function formatDuration(minutes: number): string {
  const m = Math.round(minutes);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

export function formatVerified(days: number): string {
  if (days <= 0) return "Verified today";
  if (days === 1) return "Verified yesterday";
  return `Verified ${days} days ago`;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function sumValues<T extends { freePlayValue: number; bonusPoints: number; foodCredit: number; freeDrinks: number }>(
  items: T[],
): ValueTotals {
  return items.reduce<ValueTotals>(
    (acc, c) => ({
      freePlay: acc.freePlay + c.freePlayValue,
      bonusPoints: acc.bonusPoints + c.bonusPoints,
      foodCredit: acc.foodCredit + c.foodCredit,
      freeDrinks: acc.freeDrinks + c.freeDrinks,
    }),
    { freePlay: 0, bonusPoints: 0, foodCredit: 0, freeDrinks: 0 },
  );
}

/** "Up to $40 free play · $15 food credit · 2 free drinks · 100 bonus points" */
export function describeTotals(t: ValueTotals): string[] {
  const parts: string[] = [];
  if (t.freePlay) parts.push(`$${t.freePlay} free play`);
  if (t.foodCredit) parts.push(`$${t.foodCredit} food credit`);
  if (t.freeDrinks) parts.push(plural(t.freeDrinks, "free drink", "free drinks"));
  if (t.bonusPoints) parts.push(`${t.bonusPoints.toLocaleString("en-US")} bonus points`);
  return parts;
}

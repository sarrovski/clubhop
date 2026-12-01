import { MONTHS } from "./data";
import { pacificMonth } from "./hours";

/** What to tell the user about a birthday offer, given their birth month (0–11) if set. */
export function birthdayNote(birthMonth: number | null, now: Date = new Date()): { label: string; isNow: boolean } {
  if (birthMonth === null) return { label: "Add your birthday month in My clubs to see when to claim", isNow: false };
  if (birthMonth === pacificMonth(now)) return { label: "It’s your birthday month. Claim it now.", isNow: true };
  return { label: `Claim it in ${MONTHS[birthMonth]}`, isNow: false };
}

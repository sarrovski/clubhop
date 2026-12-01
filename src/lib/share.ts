import type { Casino } from "./types";

export function dealUrl(casinoId: string): string {
  return `${window.location.origin}/?casino=${encodeURIComponent(casinoId)}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Opens the native share sheet when there is one, otherwise copies the link. */
export async function shareDeal(c: Casino): Promise<"shared" | "copied" | "cancelled" | "failed"> {
  const url = dealUrl(c.id);
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: c.name, text: `${c.offerLabel} at ${c.name}, ${c.town} (ClubHop)`, url });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    }
  }
  return (await copyText(url)) ? "copied" : "failed";
}

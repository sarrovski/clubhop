import type { StaticImageData } from "next/image";
import copperSpur from "@/assets/photos/copper-spur.jpg";
import desertOasis from "@/assets/photos/desert-oasis.jpg";
import heroTahoe from "@/assets/photos/hero-tahoe.jpg";
import heroValley from "@/assets/photos/hero-valley.jpg";
import highValley from "@/assets/photos/high-valley.jpg";
import lakeviewSummit from "@/assets/photos/lakeview-summit.jpg";
import meadowlark from "@/assets/photos/meadowlark.jpg";
import pineShore from "@/assets/photos/pine-shore.jpg";
import sagebrushCapitol from "@/assets/photos/sagebrush-capitol.jpg";
import silverThread from "@/assets/photos/silver-thread.jpg";
import truckeeBend from "@/assets/photos/truckee-bend.jpg";

/**
 * Illustrative stock photos (Wikimedia Commons, see data/image-credits.json), matched to each
 * casino's offer or town. They are NOT photos of these casinos, and the UI labels them so.
 * (File names are from an earlier version of the data.)
 */
const CASINO_PHOTOS: Record<string, StaticImageData> = {
  "grand-sierra": silverThread, // slot machine
  boomtown: copperSpur, // roulette wheel: a prize to win
  "casino-fandango": meadowlark, // plated meal: the free entrée
  "gold-dust-west-reno": silverThread, // slot machine: E-CASH is slot play
  stockmans: desertOasis, // Sand Mountain, near Fallon
  peppermill: pineShore, // cocktail
  "caesars-reno": truckeeBend, // chips
  "j-resort": highValley, // Sierra view
  "western-village": copperSpur,
  "carson-nugget": sagebrushCapitol, // Nevada State Capitol, Carson City
  "caesars-tahoe": lakeviewSummit, // Lake Tahoe
};

export const HERO_PHOTOS = { tahoe: heroTahoe, valley: heroValley } as const;

export function casinoPhoto(id: string): StaticImageData {
  return CASINO_PHOTOS[id] ?? heroTahoe;
}

import type { StaticImageData } from "next/image";
import copperSpur from "@/assets/photos/copper-spur.jpg";
import desertOasis from "@/assets/photos/desert-oasis.jpg";
import heroTahoe from "@/assets/photos/hero-tahoe.jpg";
import heroValley from "@/assets/photos/hero-valley.jpg";
import highValley from "@/assets/photos/high-valley.jpg";
import lakeviewSummit from "@/assets/photos/lakeview-summit.jpg";
import luckyRail from "@/assets/photos/lucky-rail.jpg";
import meadowlark from "@/assets/photos/meadowlark.jpg";
import pineShore from "@/assets/photos/pine-shore.jpg";
import sagebrushCapitol from "@/assets/photos/sagebrush-capitol.jpg";
import silverThread from "@/assets/photos/silver-thread.jpg";
import truckeeBend from "@/assets/photos/truckee-bend.jpg";

/** Illustrative photos (Wikimedia Commons, see data/image-credits.json). They do not show the fictional casinos. */
const CASINO_PHOTOS: Record<string, StaticImageData> = {
  "silver-thread": silverThread,
  "truckee-bend": truckeeBend,
  meadowlark,
  "copper-spur": copperSpur,
  "lucky-rail": luckyRail,
  "sagebrush-capitol": sagebrushCapitol,
  "high-valley": highValley,
  "lakeview-summit": lakeviewSummit,
  "pine-shore": pineShore,
  "desert-oasis": desertOasis,
};

export const HERO_PHOTOS = { tahoe: heroTahoe, valley: heroValley } as const;

export function casinoPhoto(id: string): StaticImageData {
  return CASINO_PHOTOS[id] ?? heroTahoe;
}

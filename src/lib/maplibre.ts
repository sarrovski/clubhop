export type MapLib = typeof import("maplibre-gl");

/** Free OpenFreeMap style: no API key. */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/** Loads MapLibre in the browser only (it needs window and WebGL). */
export async function loadMapLib(): Promise<MapLib> {
  const mod = (await import("maplibre-gl")) as unknown as MapLib & { default?: MapLib };
  return (mod.default ?? mod) as MapLib;
}

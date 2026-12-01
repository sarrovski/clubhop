import type { MetadataRoute } from "next";

/** Lets phones install ClubHop to the home screen and open it full screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ClubHop",
    short_name: "ClubHop",
    description: "Players club sign-up deals and road trips around Reno–Tahoe. Prototype with sample data.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    orientation: "portrait",
    categories: ["travel", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Plan a trip", url: "/trip", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "My clubs", url: "/clubs", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}

# ClubHop (prototype)

Mobile-first clickable prototype: players club sign-up offers around Reno, Sparks, Carson City, Lake Tahoe and Fallon, plus a road-trip planner that finds deals along your route.

All casinos, offers and codes are **fictional sample data**. No backend, accounts or payments.

## Run

```bash
npm install && npm run dev
```

Open http://localhost:3000 (best at 390px wide; on desktop the app sits in a phone-width column). No environment variables or API keys.

## What's inside

- **Next.js App Router + TypeScript + Tailwind v4.** Design tokens (colors, type sizes, spacing, radii, sheet shadow) live in `src/app/globals.css` under `@theme`.
- **Data:** `data/casinos.json` (10 fictional casinos) and `data/places.json` (fixed trip endpoints, no geocoding).
- **Map:** MapLibre GL JS with the OpenFreeMap Positron style (no key). Routes come from the public OSRM demo server; if it fails or times out (8 s) the app draws a dashed straight line and says so.
- **Route matching:** `src/lib/geo.ts` measures each casino's distance to the route polyline and its position along it, which orders the stops.
- **Local state:** age confirmation, "My clubs" and wrong-deal reports are stored in `localStorage` (`clubhop.*` keys). Clear site data to see the age gate again.

## Structure

```
src/app/            routes: / (Deals), /trip, /clubs
src/components/     AppProvider (state), AppShell, AgeGate, BottomNav
  ui/               Button, Chip, Switch, Checkbox, BottomSheet, OptionSheet
  deals/            Deals list, filters, casino card
  casino/           Detail sheet, code + QR placeholder, report form
  trip/             Place pickers, map, detour slider, trip sheet, planning logic
  clubs/            My clubs screen
src/lib/            types, data access, geo math, OSRM client, formatting, links
```

## Photos

Illustrative photos come from Wikimedia Commons under CC0 / CC BY / CC BY-SA licenses. They were cropped and resized and live in `src/assets/photos`. Credits are in `data/image-credits.json` and in the app under "Photo credits". The photos don't show the fictional casinos.

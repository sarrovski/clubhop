# ClubHop (prototype)

Players club sign-up offers at real casinos around Reno, Nevada (Reno, Sparks, Verdi, Carson City, Fallon, Stateline), plus a road-trip planner that finds clubs along your route. Mobile-first, with a web layout from 768px.

Live: https://clubhop.vercel.app

## About the data

- Every offer in `data/casinos.json` was read on the casino's **own website** (link in `sourceUrl`, date in `checkedOn`). `offerQuote` holds the casino's wording; anything a page didn't state is left out.
- Clubs whose site publishes no sign-up offer are listed as **Free to join**.
- Casinos whose sites couldn't be read automatically (Atlantis, Nugget Casino Resort, Rail City, Bally's Lake Tahoe, Golden Nugget Lake Tahoe, Carson Valley Inn, Fallon Nugget, Max Casino) are **not listed** rather than guessed. Add them by hand once checked.
- Offers change. The app tells people to confirm at the desk, links to each source page, and says ClubHop isn't affiliated with the casinos. There are no ClubHop codes: people join at the desk with photo ID.
- Photos are illustrative stock images (labeled as such), not photos of these casinos.
- To refresh: re-read each `sourceUrl`, update `offerLabel`, `offerQuote`, `perks`, `conditions` and `checkedOn`.

## Run

```bash
npm install && npm run dev
```

Open http://localhost:3000. No environment variables or API keys.

## Features

**Deals**
- Filter by clubs with a sign-up offer, free play, prizes or free to join; Saved; sort by offers first, nearest, biggest offer or name.
- Search covers names, towns, club names and perks ("entrée", "E-CASH").
- List or map view; overlapping map pins cluster ("5 clubs") and split as you zoom.
- **Type any location** (town, address, hotel) or use your current location to measure distances, via Photon (OpenStreetMap geocoding, no key). Kept on the device.

**Casino detail**
- The offer, the casino's own wording, perks, conditions, where to join, address and phone.
- **How to join** steps, a link to the offer on the casino's site, call button, directions, save, share, report a change.
- Shareable links (`/?casino=grand-sierra`); the back button closes the sheet.

**Trip**
- **Type From and To** (any address, city or casino, or current location), max detour 1–15 mi.
- Route from the OSRM demo server, straight-line fallback; stops in route order with time each adds; remove/restore stops.
- "Start trip" opens Google Maps with the stops (typed places are sent as coordinates). Settings are remembered.

**My clubs**
- Joined count, offers you can still get, "Joined" checkboxes; preferences (distance location, reset this device).

**App**
- Installable (manifest, icons); offline notice; toasts with Undo; glass UI; WCAG AA checked with axe.

## What's inside

- **Next.js App Router + TypeScript + Tailwind v4.** Design tokens live in `src/app/globals.css` under `@theme`.
- **Data:** `data/casinos.json` (11 real casinos with sourced offers) and `data/places.json` (quick-pick towns).
- **Location search:** `src/lib/geocode.ts` (Photon) and `src/components/ui/PlaceSearch.tsx` (accessible combobox).
- **Map:** MapLibre GL JS with the OpenFreeMap Positron style (no key).
- **Route matching:** `src/lib/geo.ts` measures each casino's distance to the route and its position along it.
- **Local state** (`localStorage`, `clubhop.*` keys): age confirmation, joined clubs, saved clubs, distance origin, location opt-in, trip settings, reports. "Reset ClubHop on this device" in My clubs clears it.

## Structure

```
src/app/            routes: / (Deals), /trip, /clubs; manifest, icons
src/components/     AppProvider (state), Toaster, AppShell, AgeGate, BottomNav, TopNav, OfflineBanner, Disclaimer
  ui/               Button, Chip, Switch, Checkbox, BottomSheet, OptionSheet, Photo, PlaceSearch
  deals/            Deals screen, filters, card, save button, map view, how it works
  casino/           Detail sheet, how-to-join view, perks, report form
  trip/             Place pickers, map, detour slider, trip sheet, stop list, planning logic
  clubs/            My clubs screen, preferences
src/lib/            types, data, geo, geocode (Photon), cluster, OSRM client, share, links, formatting, storage
```

## Photos

Illustrative photos come from Wikimedia Commons under CC0 / CC BY / CC BY-SA licenses, cropped and resized in `src/assets/photos`. Credits are in `data/image-credits.json` and in the app under "Photo credits". They don't show the listed casinos.

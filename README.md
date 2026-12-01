# ClubHop (prototype)

Players club sign-up offers around Reno, Sparks, Carson City, Lake Tahoe and Fallon, plus a road-trip planner that finds deals along your route. Mobile-first, with a web layout from 768px.

Live: https://clubhop.vercel.app

All casinos, offers and codes are **fictional sample data**. No backend, accounts or payments.

## Run

```bash
npm install && npm run dev
```

Open http://localhost:3000. No environment variables or API keys.

## Features

**Deals**
- Search names, towns and offers ("drink", "buffet"); filter by reward type, **Open now** and **Saved**; sort by nearest, best value or recently verified.
- **List or map** view; map pins show the offer amount.
- Save deals with the heart; joined clubs are hidden (with a way to show them).
- Distances from downtown Reno, or from **your location** if you share it (kept on the device).
- Desk status in Pacific time ("Desk open · closes 2 am").
- First-visit "How it works" card.

**Casino detail**
- Offer, ClubHop extra, conditions, desk hours, free-play note.
- **Get my code** with **Copy code**; "mark as joined" with **Undo**.
- **Share deal** (native share sheet, or copies a link). Links like `/?casino=lucky-rail` open the deal, and the browser back button closes it.
- Directions (Apple Maps on Apple devices, Google Maps elsewhere), report a wrong deal.

**Trip**
- From / To (including **Current location** once shared), max detour 1–15 mi.
- Route from the OSRM demo server, straight-line fallback if it fails.
- Stops in route order with **time each stop adds**, total time with stops, **remove a stop** (with Undo / Restore).
- "Start trip" opens Google Maps with the stops as waypoints. Settings are remembered.

**My clubs**
- Joined / offers-left stats, "Joined" checkboxes.
- Preferences: **birthday month** (birthday offers then say when to claim), location, reset this device's data.

**App**
- Installable (web app manifest, icons); offline notice; toasts announced to screen readers.
- Glass UI over Wikimedia Commons photos; WCAG AA checked with axe on every screen.

## What's inside

- **Next.js App Router + TypeScript + Tailwind v4.** Design tokens live in `src/app/globals.css` under `@theme`.
- **Data:** `data/casinos.json` (10 fictional casinos, desk hours in Pacific time) and `data/places.json` (fixed trip endpoints).
- **Map:** MapLibre GL JS with the OpenFreeMap Positron style (no key).
- **Route matching:** `src/lib/geo.ts` measures each casino's distance to the route and its position along it.
- **Local state** (`localStorage`, `clubhop.*` keys): age confirmation, joined clubs, saved deals, birthday month, location opt-in, trip settings, reports. "Reset ClubHop on this device" in My clubs clears it.

## Structure

```
src/app/            routes: / (Deals), /trip, /clubs; manifest, icons
src/components/     AppProvider (state), Toaster, AppShell, AgeGate, BottomNav, TopNav, OfflineBanner
  ui/               Button, Chip, Switch, Checkbox, BottomSheet, OptionSheet, Photo
  deals/            Deals screen, filters, card, save button, map view, how it works
  casino/           Detail sheet, desk status, code + QR placeholder, report form
  trip/             Place pickers, map, detour slider, trip sheet, stop list, planning logic
  clubs/            My clubs screen, preferences
src/lib/            types, data, geo, hours, birthday, OSRM client, share, links, formatting, storage
```

## Photos

Illustrative photos come from Wikimedia Commons under CC0 / CC BY / CC BY-SA licenses, cropped and resized in `src/assets/photos`. Credits are in `data/image-credits.json` and in the app under "Photo credits". The photos don't show the fictional casinos.

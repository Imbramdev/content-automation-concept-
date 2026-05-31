# Flight Card Generator

A local Next.js app that renders editable **fake "flight deal" cards** for posting on X (Twitter),
exports them as crisp high-resolution PNGs, and can auto-generate believable variations in bulk.

> These are **concept / promotional** cards. Prices are invented and intentionally cheap
> (always a whole number **strictly under $200**), and cabin is **always Economy**. Use the
> "Concept stamp" toggle to clearly mark posts as fan/concept content.

The default card is a faithful replica of the reference design (Los Angeles → Tokyo, $196).

## Setup

```bash
cd flight-cards
npm install
npm run dev          # http://localhost:3001
```

(Other scripts: `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`.)

## What it does

- **Live editor + preview** — edit every field (origin/destination, price, date, stops, airline +
  logo, aircraft, flight no., duration, departure & arrival time/airport/code, `+1` next-day marker,
  trip type). The card updates as you type. Cabin is locked to Economy; price is clamped to a whole
  number under $200; the trip type drives the `one-way` / `round-trip` label automatically.
- **Routes manager** — browse, select, **Add**, **Duplicate**, **Delete**, and **Import / Export
  JSON**. Selecting a route loads it into the editor + preview instantly. Routes persist to
  `data/routes.json` (gitignored), seeded on first run from `lib/seed.ts`.
- **Generator** — **Generate** loads one remixed card into the editor (then **Save to routes** if you
  like it). **Batch generate N** opens a gallery with per-card **Load / PNG / Save** and **Save all**.
  Routes/dates/airlines/aircraft/times are recombined into internally-consistent cards; price is
  always < $200 and cabin always Economy (enforced in code regardless of source).
- **Download PNG** — exports the card at ~4× (≈3880×1620, the reference's ~2.4:1 ratio), sized for an
  X post. Fonts are fully loaded before capture so the export matches the preview exactly.

## Editing the seed dataset

The 10 starter routes live in **`lib/seed.ts`** (the committed source of truth). To change them:

1. Edit the `SEED` array in `lib/seed.ts`.
2. Delete `data/routes.json` (the runtime store) so it re-seeds on the next page load.

`data/routes.json` is gitignored; `lib/seed.ts` is what ships in git.

## Optional AI generator mode

The generator's data source is swappable. By default it uses fully-local **remix** mode. To plug in an
AI source later:

```bash
cp .env.local.example .env.local
# set FLIGHT_AI_MODE=1 and FLIGHT_AI_API_KEY=... and implement aiSource.build()
```

The key is only ever read server-side (`app/api/generate`). Implement your model call in
`lib/generator/source.ts` (`aiSource.build`). The **price < $200** and **Economy** rules are enforced
in `lib/generator/index.ts` (`finalize`) for *every* source, so AI output can't violate them. If AI
mode is enabled but not implemented, generation gracefully falls back to remix.

## Project map

| Area | Path |
|------|------|
| Design tokens (hex colors, sizes) | `config/tokens.ts` |
| Card type + Zod validation | `lib/types.ts` |
| Seed dataset | `lib/seed.ts` |
| JSON persistence (atomic writes) | `lib/paths.ts`, `lib/store.ts` |
| Route APIs | `app/api/routes/route.ts`, `app/api/routes/[id]/route.ts` |
| Generator | `lib/generator/{pools,remix,source,index}.ts`, `app/api/generate/route.ts` |
| PNG export | `lib/export-png.ts` |
| The card (presentational) | `components/FlightCardView.tsx` |
| Preview scaling + capture | `components/CardStage.tsx` |
| Editor / manager / generator UI | `components/{EditorForm,RoutesManager,GeneratorPanel}.tsx` |
| Airline logos + icons | `components/LogoMark.tsx`, `components/icons.tsx` |
| App shell | `app/layout.tsx`, `app/page.tsx`, `app/globals.css` |

## Notes / gotchas

- **Colors must be hex/rgb inside the card.** `html-to-image` rasterizes `oklch()` incorrectly and
  Tailwind 4's default palette is oklch, so everything in the captured card subtree
  (`FlightCardView` + children) uses inline hex from `config/tokens.ts` only — no Tailwind color
  utilities. App chrome (panels/buttons) outside the card can use Tailwind freely.
- **Airline logos** are clean stylized concept marks in each brand color, kept in one map
  (`components/LogoMark.tsx`) so they're easy to swap for licensed files later.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Geist + Geist Mono fonts ·
Zod · `html-to-image` · `nanoid`.

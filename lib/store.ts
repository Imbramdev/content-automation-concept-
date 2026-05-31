import { existsSync, readFileSync } from "node:fs";
import { ROUTES_FILE, atomicWriteJSON } from "./paths";
import { RoutesFileSchema, type FlightCard } from "./types";
import { SEED } from "./seed";

/**
 * Server-only JSON persistence for saved routes. On first run (no file yet) the
 * store is seeded from lib/seed.ts. Reads validate against RoutesFileSchema and
 * fall back to the seed if the file is missing/corrupt so the app never breaks.
 */
export function readRoutes(): FlightCard[] {
  if (!existsSync(ROUTES_FILE)) {
    atomicWriteJSON(ROUTES_FILE, SEED);
    return SEED;
  }
  try {
    const raw = JSON.parse(readFileSync(ROUTES_FILE, "utf8"));
    const parsed = RoutesFileSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    console.error("[store] routes.json failed validation; using seed", parsed.error.flatten());
  } catch (err) {
    console.error("[store] routes.json unreadable; using seed", err);
  }
  return SEED;
}

/** Validate + atomically replace the whole dataset. */
export function writeRoutes(cards: FlightCard[]): FlightCard[] {
  const parsed = RoutesFileSchema.parse(cards);
  atomicWriteJSON(ROUTES_FILE, parsed);
  return parsed;
}

/** Insert or update a single card (by id). */
export function upsertRoute(card: FlightCard): FlightCard[] {
  const routes = readRoutes();
  const i = routes.findIndex((r) => r.id === card.id);
  if (i >= 0) routes[i] = card;
  else routes.push(card);
  return writeRoutes(routes);
}

/** Remove a card by id. */
export function deleteRoute(id: string): FlightCard[] {
  return writeRoutes(readRoutes().filter((r) => r.id !== id));
}

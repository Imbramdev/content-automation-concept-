import { z } from "zod";

/** Airline logo marks available in components/LogoMark.tsx. */
export const LOGOS = [
  "delta",
  "ba",
  "american",
  "jetblue",
  "united",
  "virgin",
  "generic",
] as const;
export type Logo = (typeof LOGOS)[number];

export const TRIPS = ["One-way", "Round-trip"] as const;
export type Trip = (typeof TRIPS)[number];

/** Cabin is always Economy for these promotional cards. */
export const CABIN = "Economy" as const;
export type Cabin = typeof CABIN;

const StopSchema = z.object({
  time: z.string().min(1),
  airport: z.string().min(1),
  code: z.string().min(1),
});

/**
 * Single source of truth for a flight-deal card. Used by the editor, the
 * persistence layer (API + JSON import/export), and the generator. The rules
 * "price strictly < 200 (whole number)" and "cabin always Economy" are encoded
 * here so every code path is validated against them.
 */
export const FlightCardSchema = z.object({
  id: z.string().min(1),
  origin: z.string().min(1),
  dest: z.string().min(1),
  trip: z.enum(TRIPS),
  cabin: z.literal(CABIN),
  price: z.number().int().min(1).max(199), // always < 200, whole number
  date: z.string().min(1), // e.g. "Mon 31 Aug"
  stops: z.string().min(1), // "Direct" | "1 stop" | ...
  airline: z.string().min(1),
  logo: z.enum(LOGOS),
  aircraft: z.string(),
  flight: z.string(),
  dur: z.string(), // "11h 20m"
  dep: StopSchema,
  arr: StopSchema.extend({
    plus: z.union([z.literal("+1"), z.literal("")]), // "+1" lands next day, else ""
  }),
});

export type FlightCard = z.infer<typeof FlightCardSchema>;

/** The whole saved dataset — used by GET/PUT /api/routes and JSON import. */
export const RoutesFileSchema = z.array(FlightCardSchema);

/** Partial card for PATCH /api/routes/[id]. */
export const FlightCardPatchSchema = FlightCardSchema.partial();

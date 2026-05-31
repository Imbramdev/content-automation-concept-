import type { FlightCard } from "@/lib/types";
import { remixSource } from "./remix";

/**
 * A draft card from a generator source — everything except the fields the
 * finalize() gate owns (`id`, `cabin`). `price` may be present but is always
 * re-clamped to a whole number < 200 in lib/generator/index.ts.
 */
export type DraftCard = Omit<FlightCard, "id" | "cabin">;

export interface GeneratorSource {
  name: "remix" | "ai";
  build(opts?: { seedRoutes?: FlightCard[] }): Promise<DraftCard>;
}

/**
 * Stub AI source. Plug your model call in here; it only runs when
 * FLIGHT_AI_MODE=1 and FLIGHT_AI_API_KEY are set (read server-side). Until
 * implemented it throws, and index.ts gracefully falls back to remix.
 */
export const aiSource: GeneratorSource = {
  name: "ai",
  async build() {
    throw new Error(
      "AI generator mode is enabled but not implemented. Add your model call in lib/generator/source.ts (aiSource.build). Falling back to remix.",
    );
  },
};

/** Choose the active source. Default is fully-local remix. */
export function getSource(): GeneratorSource {
  if (process.env.FLIGHT_AI_MODE === "1" && process.env.FLIGHT_AI_API_KEY) {
    return aiSource;
  }
  return remixSource;
}

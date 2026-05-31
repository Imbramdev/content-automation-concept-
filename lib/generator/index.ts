import { nanoid } from "nanoid";
import { FlightCardSchema, type FlightCard } from "@/lib/types";
import { getSource, type DraftCard } from "./source";
import { remixSource } from "./remix";

/**
 * The rule gate. Runs for EVERY source (remix or AI) so the core constraints
 * hold no matter where a draft came from:
 *   • price is a whole number, strictly < 200
 *   • cabin is always "Economy"
 * Then a final schema parse guarantees a fully-valid FlightCard (or throws).
 */
function finalize(draft: DraftCard): FlightCard {
  const price = Math.min(199, Math.max(29, Math.round(Number(draft.price) || 99)));
  return FlightCardSchema.parse({
    ...draft,
    id: nanoid(),
    cabin: "Economy",
    price,
  });
}

/** Generate one card. Falls back to remix if the active source errors. */
export async function generateCard(seedRoutes: FlightCard[] = []): Promise<FlightCard> {
  let draft: DraftCard;
  try {
    draft = await getSource().build({ seedRoutes });
  } catch (err) {
    console.error("[generator] source failed; falling back to remix", err);
    draft = await remixSource.build({ seedRoutes });
  }
  return finalize(draft);
}

/**
 * Generate N cards for bulk posting. Tries to keep routes distinct (by
 * dep→arr code pair); if the pool is too small to fill N distinct, it allows
 * repeats so the requested count is always returned.
 */
export async function generateBatch(n: number, seedRoutes: FlightCard[] = []): Promise<FlightCard[]> {
  const count = Math.min(50, Math.max(1, Math.floor(n)));
  const out: FlightCard[] = [];
  const seen = new Set<string>();

  for (let attempt = 0; out.length < count && attempt < count * 6; attempt++) {
    const card = await generateCard(seedRoutes);
    const key = `${card.dep.code}-${card.arr.code}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(card);
  }
  while (out.length < count) out.push(await generateCard(seedRoutes));
  return out;
}

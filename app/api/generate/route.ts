import { NextResponse } from "next/server";
import { generateCard, generateBatch } from "@/lib/generator";
import { readRoutes } from "@/lib/store";

export const runtime = "nodejs";

/**
 * GET ?n=N — generate card(s) server-side (keeps any future AI key off the
 * client). n=1 returns { card }; n>1 returns { cards }.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const n = Math.min(50, Math.max(1, parseInt(url.searchParams.get("n") ?? "1", 10) || 1));
  const seedRoutes = readRoutes();

  if (n === 1) {
    return NextResponse.json({ card: await generateCard(seedRoutes) });
  }
  return NextResponse.json({ cards: await generateBatch(n, seedRoutes) });
}

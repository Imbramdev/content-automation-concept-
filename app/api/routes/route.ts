import { NextResponse } from "next/server";
import { readRoutes, writeRoutes } from "@/lib/store";
import { RoutesFileSchema } from "@/lib/types";

export const runtime = "nodejs";

/** GET — list all saved routes (seeds the store on first run). */
export async function GET() {
  return NextResponse.json({ routes: readRoutes() });
}

/**
 * PUT — replace the whole dataset. This is the single write path used by the
 * client for add / duplicate / delete / reorder / import (the client sends the
 * full array). Validated against RoutesFileSchema, so price<200 + Economy hold.
 */
export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = RoutesFileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid routes payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  return NextResponse.json({ routes: writeRoutes(parsed.data) });
}

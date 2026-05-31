import { NextResponse } from "next/server";
import { readRoutes, upsertRoute, deleteRoute } from "@/lib/store";
import { FlightCardSchema, FlightCardPatchSchema } from "@/lib/types";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH — live-save edits to one card (merged onto the stored record). */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const patch = FlightCardPatchSchema.safeParse(body);
  if (!patch.success) {
    return NextResponse.json(
      { error: "Invalid patch", details: patch.error.flatten() },
      { status: 400 },
    );
  }
  const current = readRoutes().find((r) => r.id === id);
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const merged = FlightCardSchema.safeParse({ ...current, ...patch.data, id });
  if (!merged.success) {
    return NextResponse.json(
      { error: "Invalid result", details: merged.error.flatten() },
      { status: 400 },
    );
  }
  return NextResponse.json({ route: merged.data, routes: upsertRoute(merged.data) });
}

/** DELETE — remove one card by id. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return NextResponse.json({ ok: true, routes: deleteRoute(id) });
}

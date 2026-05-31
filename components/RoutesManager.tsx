"use client";

import { useRef, useState } from "react";
import { nanoid } from "nanoid";
import { RoutesFileSchema, type FlightCard } from "@/lib/types";
import { LogoMark } from "./LogoMark";

/**
 * Browse / select / add / duplicate / delete saved routes, plus JSON
 * import & export. All mutations flow through onChangeRoutes(nextArray), which
 * the page persists via PUT /api/routes (the single write path).
 */
export function RoutesManager({
  routes,
  selectedId,
  onSelect,
  onChangeRoutes,
}: {
  routes: FlightCard[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onChangeRoutes: (next: FlightCard[]) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const add = () => {
    const card = blankCard();
    onChangeRoutes([...routes, card]);
    onSelect(card.id);
  };

  const duplicate = () => {
    const src = routes.find((r) => r.id === selectedId) ?? routes[0];
    if (!src) return;
    const copy: FlightCard = { ...src, id: nanoid() };
    const i = routes.findIndex((r) => r.id === src.id);
    const next = [...routes];
    next.splice(i + 1, 0, copy);
    onChangeRoutes(next);
    onSelect(copy.id);
  };

  const remove = (id: string) => {
    const i = routes.findIndex((r) => r.id === id);
    const next = routes.filter((r) => r.id !== id);
    onChangeRoutes(next);
    if (selectedId === id && next.length) {
      onSelect(next[Math.min(i, next.length - 1)].id);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(routes, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flight-routes.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    setError(null);
    try {
      const parsed = RoutesFileSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) {
        setError(`Invalid file: ${parsed.error.issues[0]?.message ?? "schema mismatch"}`);
        return;
      }
      if (!parsed.data.length) {
        setError("That file has no routes.");
        return;
      }
      onChangeRoutes(parsed.data);
      onSelect(parsed.data[0].id);
    } catch {
      setError("Could not parse that file as JSON.");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#fafafa]">
          Routes <span className="text-[#6f6f76]">({routes.length})</span>
        </h2>
        <div className="flex gap-1.5">
          <button className={BTN} onClick={add}>
            + Add
          </button>
          <button className={BTN} onClick={duplicate} disabled={!routes.length}>
            Duplicate
          </button>
        </div>
      </div>

      <div className="flex max-h-[260px] flex-col gap-1.5 overflow-y-auto pr-1">
        {routes.map((r) => {
          const active = r.id === selectedId;
          return (
            <div
              key={r.id}
              onClick={() => onSelect(r.id)}
              className={`group flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${
                active ? "border-[#fafafa] bg-[#161619]" : "border-[#232329] hover:border-[#3a3a44]"
              }`}
            >
              <span className="flex h-6 w-7 shrink-0 items-center justify-center">
                <LogoMark logo={r.logo} height={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-[#fafafa]">
                  {r.origin} → {r.dest}
                </span>
                <span className="block truncate text-xs text-[#8a8a8e]">
                  {r.airline} · {r.stops}
                </span>
              </span>
              <span className="shrink-0 font-mono text-sm text-[#fafafa]">${r.price}</span>
              <button
                className="shrink-0 rounded px-1.5 text-[#6f6f76] opacity-0 hover:text-[#f43f5e] group-hover:opacity-100"
                title="Delete route"
                onClick={(e) => {
                  e.stopPropagation();
                  remove(r.id);
                }}
              >
                ✕
              </button>
            </div>
          );
        })}
        {!routes.length && <p className="px-1 py-4 text-sm text-[#6f6f76]">No routes yet — add one.</p>}
      </div>

      <div className="flex gap-1.5">
        <button className={BTN} onClick={exportJson} disabled={!routes.length}>
          Export JSON
        </button>
        <button className={BTN} onClick={() => fileRef.current?.click()}>
          Import JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importJson(f);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="text-xs text-[#f43f5e]">{error}</p>}
    </div>
  );
}

const BTN =
  "rounded-md border border-[#2a2a31] bg-[#1b1b20] px-2.5 py-1.5 text-xs text-[#e6e6e8] hover:border-[#3a3a44] disabled:cursor-not-allowed disabled:opacity-40";

function blankCard(): FlightCard {
  return {
    id: nanoid(),
    origin: "New York",
    dest: "Miami",
    trip: "One-way",
    cabin: "Economy",
    price: 99,
    date: "Fri 12 Jun",
    stops: "Direct",
    airline: "JetBlue Airways",
    logo: "jetblue",
    aircraft: "Airbus A320",
    flight: "B6 1000",
    dur: "3h 15m",
    dep: { time: "8:30 AM", airport: "John F. Kennedy International Airport", code: "JFK" },
    arr: { time: "11:45 AM", airport: "Miami International Airport", code: "MIA", plus: "" },
  };
}

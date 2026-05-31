"use client";

import { useRef, useState } from "react";
import { CARD } from "@/config/tokens";
import type { FlightCard } from "@/lib/types";
import { FlightCardView } from "./FlightCardView";
import { exportCardPng } from "@/lib/export-png";

/**
 * Automated generator UI. "Generate" loads one remixed card into the
 * editor/preview (save on demand). "Batch generate N" produces a gallery of
 * cards with per-card Load / Download / Save and a "Save all" action.
 */
export function GeneratorPanel({
  onLoadCard,
  onSaveCards,
}: {
  onLoadCard: (card: FlightCard) => void;
  onSaveCards: (cards: FlightCard[]) => void;
}) {
  const [batchN, setBatchN] = useState(6);
  const [batch, setBatch] = useState<FlightCard[]>([]);
  const [busy, setBusy] = useState<null | "one" | "many">(null);
  const [error, setError] = useState<string | null>(null);

  const generateOne = async () => {
    setBusy("one");
    setError(null);
    try {
      const res = await fetch("/api/generate?n=1");
      const data = await res.json();
      if (data.card) onLoadCard(data.card);
      else setError("Generation failed.");
    } catch {
      setError("Generation request failed.");
    } finally {
      setBusy(null);
    }
  };

  const generateBatch = async () => {
    setBusy("many");
    setError(null);
    try {
      const res = await fetch(`/api/generate?n=${batchN}`);
      const data = await res.json();
      setBatch(data.cards ?? []);
    } catch {
      setError("Batch request failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#fafafa]">Generator</h2>
        <span className="text-xs text-[#6f6f76]">remix · sub-$200 · Economy</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button className={BTN_PRIMARY} onClick={generateOne} disabled={busy !== null}>
          {busy === "one" ? "Generating…" : "Generate"}
        </button>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={1}
            max={50}
            value={batchN}
            onChange={(e) => setBatchN(Math.min(50, Math.max(1, parseInt(e.target.value, 10) || 1)))}
            className="w-14 rounded-md border border-[#2a2a31] bg-[#131317] px-2 py-1.5 text-sm text-[#fafafa] outline-none focus:border-[#4b4b55]"
          />
          <button className={BTN} onClick={generateBatch} disabled={busy !== null}>
            {busy === "many" ? "Generating…" : "Batch generate"}
          </button>
        </div>
      </div>
      {error && <p className="text-xs text-[#f43f5e]">{error}</p>}

      {batch.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8a8a8e]">{batch.length} generated</span>
            <div className="flex gap-1.5">
              <button className={BTN} onClick={() => onSaveCards(batch)}>
                Save all to routes
              </button>
              <button className={BTN} onClick={() => setBatch([])}>
                Clear
              </button>
            </div>
          </div>
          <div className="grid max-h-[440px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
            {batch.map((c) => (
              <GalleryCard key={c.id} card={c} onLoad={onLoadCard} onSave={(card) => onSaveCards([card])} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const SCALE = 0.165; // mini preview ~320px wide (card native is 1942px)

function GalleryCard({
  card,
  onLoad,
  onSave,
}: {
  card: FlightCard;
  onLoad: (c: FlightCard) => void;
  onSave: (c: FlightCard) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#232329] p-2">
      <div
        style={{
          width: CARD.nativeW * SCALE,
          height: CARD.nativeH * SCALE,
          position: "relative",
          overflow: "hidden",
          borderRadius: 8,
          maxWidth: "100%",
        }}
      >
        <div
          ref={ref}
          style={{
            width: CARD.nativeW,
            height: CARD.nativeH,
            transform: `scale(${SCALE})`,
            transformOrigin: "top left",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          <FlightCardView card={card} />
        </div>
      </div>
      <div className="flex gap-1.5">
        <button className={BTN_SM} onClick={() => onLoad(card)}>
          Load
        </button>
        <button className={BTN_SM} onClick={() => ref.current && exportCardPng(ref.current, card)}>
          PNG
        </button>
        <button className={BTN_SM} onClick={() => onSave(card)}>
          Save
        </button>
      </div>
    </div>
  );
}

const BTN =
  "rounded-md border border-[#2a2a31] bg-[#1b1b20] px-2.5 py-1.5 text-xs text-[#e6e6e8] hover:border-[#3a3a44] disabled:cursor-not-allowed disabled:opacity-40";
const BTN_SM =
  "flex-1 rounded-md border border-[#2a2a31] bg-[#1b1b20] px-2 py-1 text-xs text-[#e6e6e8] hover:border-[#3a3a44]";
const BTN_PRIMARY =
  "rounded-md bg-[#fafafa] px-3.5 py-1.5 text-sm font-medium text-[#08080a] hover:bg-[#e6e6e8] disabled:cursor-not-allowed disabled:opacity-40";

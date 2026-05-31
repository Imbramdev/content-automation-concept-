"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FlightCard } from "@/lib/types";
import { CardStage } from "@/components/CardStage";
import { EditorForm } from "@/components/EditorForm";
import { RoutesManager } from "@/components/RoutesManager";
import { GeneratorPanel } from "@/components/GeneratorPanel";
import { exportCardPng } from "@/lib/export-png";

export default function Page() {
  const [routes, setRoutes] = useState<FlightCard[]>([]);
  const [card, setCard] = useState<FlightCard | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [concept, setConcept] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const captureRef = useRef<HTMLDivElement>(null);
  const putTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initial load (seeds the store server-side on first run).
  useEffect(() => {
    fetch("/api/routes")
      .then((r) => r.json())
      .then((d: { routes: FlightCard[] }) => {
        setRoutes(d.routes);
        if (d.routes[0]) {
          setCard({ ...d.routes[0] });
          setSelectedId(d.routes[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  /** Set routes and persist via PUT (debounced for live keystrokes). */
  const persistRoutes = useCallback((next: FlightCard[], debounce = false) => {
    setRoutes(next);
    if (putTimer.current) clearTimeout(putTimer.current);
    const doPut = () =>
      fetch("/api/routes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      }).catch(() => {});
    if (debounce) putTimer.current = setTimeout(doPut, 500);
    else doPut();
  }, []);

  const selectRoute = useCallback(
    (id: string) => {
      const found = routes.find((r) => r.id === id);
      if (found) {
        setCard({ ...found });
        setSelectedId(id);
      }
    },
    [routes],
  );

  // Live edit: update preview immediately; if the card is saved, persist (debounced).
  const onCardChange = useCallback(
    (next: FlightCard) => {
      setCard(next);
      setRoutes((prev) => {
        if (!prev.some((r) => r.id === next.id)) return prev;
        const updated = prev.map((r) => (r.id === next.id ? next : r));
        if (putTimer.current) clearTimeout(putTimer.current);
        putTimer.current = setTimeout(() => {
          fetch("/api/routes", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updated),
          }).catch(() => {});
        }, 500);
        return updated;
      });
    },
    [],
  );

  // Load a generated (unsaved) card into the editor/preview.
  const loadCard = useCallback((c: FlightCard) => {
    setCard({ ...c });
    setSelectedId(c.id);
  }, []);

  // Append generated card(s) to the saved routes.
  const saveCards = useCallback(
    (cards: FlightCard[]) => {
      setRoutes((prev) => {
        const existing = new Set(prev.map((r) => r.id));
        const toAdd = cards.filter((c) => !existing.has(c.id));
        if (!toAdd.length) return prev;
        const next = [...prev, ...toAdd];
        fetch("/api/routes", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        }).catch(() => {});
        return next;
      });
      if (cards[0]) setSelectedId(cards[cards.length - 1].id);
    },
    [],
  );

  const isSaved = !!card && routes.some((r) => r.id === card.id);

  const saveCurrent = () => {
    if (card && !isSaved) saveCards([card]);
  };

  const download = async () => {
    if (!captureRef.current || !card) return;
    setExporting(true);
    try {
      await exportCardPng(captureRef.current, card);
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-[1500px] px-4 py-6 sm:px-6">
      <header className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-[#fafafa]">Flight Card Generator</h1>
        <p className="text-sm text-[#8a8a8e]">
          Fake promo flight cards for X — prices always under $200, cabin always Economy.
        </p>
      </header>

      {loading || !card ? (
        <div className="text-sm text-[#8a8a8e]">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_1fr]">
          {/* Left: manager + editor */}
          <aside className="flex flex-col gap-5 rounded-xl border border-[#232329] bg-[#0e0e11] p-4">
            <RoutesManager
              routes={routes}
              selectedId={selectedId}
              onSelect={selectRoute}
              onChangeRoutes={(next) => persistRoutes(next)}
            />
            <div className="h-px bg-[#232329]" />
            <EditorForm card={card} onChange={onCardChange} />
          </aside>

          {/* Right: preview + controls + generator */}
          <section className="flex flex-col gap-5">
            <div className="rounded-xl border border-[#232329] bg-[#0e0e11] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    className="rounded-md bg-[#fafafa] px-3.5 py-1.5 text-sm font-medium text-[#08080a] hover:bg-[#e6e6e8] disabled:opacity-50"
                    onClick={download}
                    disabled={exporting}
                  >
                    {exporting ? "Exporting…" : "Download PNG"}
                  </button>
                  {!isSaved && (
                    <button
                      className="rounded-md border border-[#2a2a31] bg-[#1b1b20] px-3 py-1.5 text-sm text-[#e6e6e8] hover:border-[#3a3a44]"
                      onClick={saveCurrent}
                    >
                      Save to routes
                    </button>
                  )}
                  {isSaved && <span className="text-xs text-[#6f6f76]">Saved · edits auto-save</span>}
                </div>
                <label className="flex items-center gap-2 text-sm text-[#e6e6e8]">
                  <input type="checkbox" checked={concept} onChange={(e) => setConcept(e.target.checked)} />
                  Concept stamp
                </label>
              </div>
              <CardStage card={card} concept={concept} captureRef={captureRef} />
            </div>

            <div className="rounded-xl border border-[#232329] bg-[#0e0e11] p-4">
              <GeneratorPanel onLoadCard={loadCard} onSaveCards={saveCards} />
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

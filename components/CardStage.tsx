"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { CARD } from "@/config/tokens";
import type { FlightCard } from "@/lib/types";
import { FlightCardView } from "./FlightCardView";

/**
 * Wraps FlightCardView for on-screen preview: the card always renders at native
 * size (CARD.nativeW × nativeH) and is scaled down with a CSS transform to fit
 * the container. `captureRef` points at the native-size node so export-png can
 * serialize it at full resolution regardless of the preview scale.
 */
export function CardStage({
  card,
  concept,
  captureRef,
}: {
  card: FlightCard;
  concept: boolean;
  captureRef: RefObject<HTMLDivElement | null>;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setScale(Math.min(1, el.clientWidth / CARD.nativeW));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapRef} style={{ width: "100%" }}>
      <div
        style={{
          position: "relative",
          width: CARD.nativeW * scale,
          height: CARD.nativeH * scale,
          marginInline: "auto",
        }}
      >
        <div
          ref={captureRef}
          data-capture-card
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: CARD.nativeW,
            height: CARD.nativeH,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <FlightCardView card={card} concept={concept} />
        </div>
      </div>
    </div>
  );
}

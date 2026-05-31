import { toPng } from "html-to-image";
import { CARD, COLORS } from "@/config/tokens";
import { slugify } from "@/lib/format";
import type { FlightCard } from "@/lib/types";

/**
 * Capture a card node to a high-resolution PNG and trigger a download.
 *
 * `node` is the native-size (CARD.nativeW × nativeH) capture div, which is
 * CSS-transform-scaled for preview. We pass explicit width/height and override
 * `transform: none`, so html-to-image serializes it at native size and then
 * multiplies by pixelRatio (~4×) → a crisp, X-ready image. Waiting on
 * document.fonts.ready ensures Geist/Geist Mono match the preview exactly.
 */
export async function exportCardPng(node: HTMLElement, card: FlightCard): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  // Two rAFs so any pending layout/style change is fully applied before capture.
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

  const dataUrl = await toPng(node, {
    pixelRatio: CARD.exportScale,
    width: CARD.nativeW,
    height: CARD.nativeH,
    backgroundColor: COLORS.bg,
    style: { transform: "none", transformOrigin: "top left", margin: "0" },
    cacheBust: true,
  });

  const link = document.createElement("a");
  link.download = `flight-${slugify(`${card.origin}-${card.dest}-${card.price}`)}.png`;
  link.href = dataUrl;
  link.click();
}

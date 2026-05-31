import type { Trip } from "@/lib/types";

/**
 * Design tokens for the flight card. Everything that ends up inside the
 * captured card subtree must be hex/rgb — html-to-image rasterizes oklch()
 * incorrectly, and Tailwind 4's default palette is oklch. So the card uses
 * ONLY these tokens via inline styles (no Tailwind color utilities).
 */
export const COLORS = {
  bg: "#08080a", // near-black card background
  text: "#fafafa", // off-white primary text
  muted: "#8a8a8e", // muted gray secondary text
  boxFill: "#101012", // lifted flight-box fill
  boxBorder: "rgba(255,255,255,0.07)", // subtle flight-box border
  hairline: "rgba(255,255,255,0.10)", // divider line
  ringDot: "rgba(255,255,255,0.55)", // hollow timeline ring stroke
  timeline: "rgba(255,255,255,0.18)", // vertical connecting line
  mint: "#4ade80", // "Direct"
  amber: "#fbbf24", // has stops
  plusRed: "#f43f5e", // "+1" next-day marker
} as const;

/** Font stacks resolve to the Geist variables set on <html> in app/layout.tsx. */
export const FONTS = {
  sans: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: 'var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

/**
 * Card geometry at the reference's TRUE native scale. The reference PNG is
 * 1942×810 at 1× (not a 2× screenshot), so the spec px sizes (title 58, logo 46)
 * are the actual pixels in a 1942-wide canvas. All values below are measured
 * directly from the reference. The preview scales the whole card down with a CSS
 * transform; export re-renders at native size × exportScale.
 */
export const CARD = {
  nativeW: 1942,
  nativeH: 810, // ratio ≈ 2.398 : 1 (matches the reference exactly)
  padX: 60,
  padTop: 56,
  padBottom: 62,
  radius: 28, // flight-box corner radius
  logoH: 64,
  pricePx: 54,
  titlePx: 58,
  sectionPx: 30, // "Departing flight · date · stops" line
  timePx: 30, // bold stop times
  airportPx: 28, // airport name (regular)
  monoPx: 18, // mono secondary text (one-way / subtitle / travel / footer)
  exportScale: 2, // 2× → 3884×1620 PNG (X-ready)
} as const;

export const FIXED = {
  bringAFriend: "Bring a friend",
  conceptLabel: "Concept · not affiliated",
} as const;

/** Small mono label under the price follows the trip type. */
export const TRIP_LABEL: Record<Trip, string> = {
  "One-way": "one-way",
  "Round-trip": "round-trip",
};

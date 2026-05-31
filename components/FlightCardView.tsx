import type { CSSProperties } from "react";
import type { FlightCard } from "@/lib/types";
import { CARD, COLORS, FONTS, FIXED, TRIP_LABEL } from "@/config/tokens";
import { LogoMark } from "./LogoMark";
import { ClockIcon, CirclePlusIcon } from "./icons";

/**
 * Pure, stateless presentational card — a faithful, measured replica of the
 * reference design at its native 1942×810 scale. The parent (CardStage) scales
 * it down for preview and captures it at native size for export. Every
 * color/size is an inline hex/rgb token (NO Tailwind color utilities, NO oklch)
 * so PNG export matches exactly.
 */
export function FlightCardView({
  card,
  concept = false,
}: {
  card: FlightCard;
  concept?: boolean;
}) {
  const isDirect = card.stops.trim().toLowerCase() === "direct";

  return (
    <div style={rootStyle}>
      {/* Price block — absolute top-right so the title flows directly under the logo. */}
      <div style={{ position: "absolute", top: 116, right: CARD.padX, textAlign: "right" }}>
        <div
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: CARD.pricePx,
            letterSpacing: -1.5,
            lineHeight: 1,
          }}
        >
          ${card.price}
        </div>
        <div style={{ fontFamily: FONTS.mono, fontSize: 17, color: COLORS.muted, marginTop: 10 }}>
          {TRIP_LABEL[card.trip]}
        </div>
      </div>

      {/* Logo (top-left) */}
      <LogoMark logo={card.logo} height={CARD.logoH} />

      {/* Big title: Origin → Destination */}
      <h1
        style={{
          fontFamily: FONTS.sans,
          fontWeight: 800,
          fontSize: CARD.titlePx,
          letterSpacing: -2,
          lineHeight: 1.04,
          margin: "44px 0 0",
          display: "flex",
          alignItems: "center",
          flexWrap: "nowrap",
        }}
      >
        <span style={{ whiteSpace: "nowrap" }}>{card.origin}</span>
        <span style={{ color: COLORS.muted, fontWeight: 500, margin: "0 22px", fontSize: "0.82em" }}>→</span>
        <span style={{ whiteSpace: "nowrap" }}>{card.dest}</span>
      </h1>

      {/* Subtitle (mono, muted) */}
      <div style={{ ...monoMuted, marginTop: 26, display: "flex", alignItems: "center" }}>
        <span>{card.trip}</span>
        <Dot />
        <span>{card.cabin}</span>
        <Dot />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <CirclePlusIcon size={18} color={COLORS.muted} />
          {FIXED.bringAFriend}
        </span>
      </div>

      {/* Hairline divider */}
      <div style={{ height: 1, background: COLORS.hairline, margin: "34px 0 0" }} />

      {/* Section line */}
      <div
        style={{
          fontFamily: FONTS.sans,
          fontSize: CARD.sectionPx,
          marginTop: 30,
          display: "flex",
          alignItems: "center",
        }}
      >
        <span style={{ fontWeight: 700, color: COLORS.text }}>Departing flight</span>
        <Dot />
        <span style={{ color: COLORS.muted }}>{card.date}</span>
        <Dot />
        <span style={{ color: isDirect ? COLORS.mint : COLORS.amber, fontWeight: 600 }}>{card.stops}</span>
      </div>

      {/* Flight box */}
      <div
        style={{
          background: COLORS.boxFill,
          border: `1px solid ${COLORS.boxBorder}`,
          borderRadius: CARD.radius,
          padding: "44px 44px 56px", // bottom padding > top, matching the reference
          marginTop: 28,
        }}
      >
        {/* timeline */}
        <div style={{ position: "relative" }}>
          {/* connecting line: from dep ring center to arr ring center, behind the rings */}
          <div
            style={{
              position: "absolute",
              left: RING / 2 - 1.25,
              top: ROW_H / 2,
              bottom: ROW_H / 2,
              width: 2.5,
              background: COLORS.timeline,
              zIndex: 0,
            }}
          />
          <StopRow>
            <Ring />
            <TimeBlock time={card.dep.time} />
            <Dot />
            <AirportBlock airport={card.dep.airport} code={card.dep.code} />
          </StopRow>

          <StopRow>
            <RailSpacer />
            <span style={{ ...monoMuted, fontSize: 19, display: "inline-flex", alignItems: "center", gap: 9 }}>
              <ClockIcon size={17} color={COLORS.muted} />
              Travel time: {card.dur}
            </span>
          </StopRow>

          <StopRow>
            <Ring />
            <TimeBlock time={card.arr.time} plus={card.arr.plus} />
            <Dot />
            <AirportBlock airport={card.arr.airport} code={card.arr.code} />
          </StopRow>
        </div>

        {/* footer (mono, muted) */}
        <div style={{ ...monoMuted, marginTop: 14, display: "flex", alignItems: "center", flexWrap: "wrap" }}>
          <span>{card.airline}</span>
          <Dot />
          <span>{card.cabin}</span>
          <Dot />
          <span>{card.aircraft}</span>
          <Dot />
          <span>{card.flight}</span>
        </div>
      </div>

      {/* Optional concept stamp */}
      {concept && (
        <div
          style={{
            position: "absolute",
            right: 30,
            bottom: 22,
            fontFamily: FONTS.mono,
            fontSize: 15,
            color: COLORS.muted,
            opacity: 0.8,
            border: `1px solid ${COLORS.boxBorder}`,
            borderRadius: 8,
            padding: "5px 11px",
            letterSpacing: 0.2,
          }}
        >
          {FIXED.conceptLabel}
        </div>
      )}
    </div>
  );
}

/* ── geometry constants (native px) ── */
const RING = 18; // hollow ring diameter
const ROW_H = 66; // stop-row height; ring centers land ~131px apart (connector length)

const rootStyle: CSSProperties = {
  position: "relative",
  width: CARD.nativeW,
  height: CARD.nativeH,
  boxSizing: "border-box",
  padding: `${CARD.padTop}px ${CARD.padX}px ${CARD.padBottom}px`,
  background: COLORS.bg,
  color: COLORS.text,
  fontFamily: FONTS.sans,
  overflow: "hidden",
};

const monoMuted: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: CARD.monoPx,
  color: COLORS.muted,
};

/** Middot separator with consistent spacing. */
function Dot() {
  return <span style={{ color: COLORS.muted, margin: "0 11px" }}>·</span>;
}

/** Hollow timeline ring. Background = box fill so the connecting line behind it
 *  is hidden, making the line appear to emerge from the ring edges. */
function Ring() {
  return (
    <span
      style={{
        flexShrink: 0,
        width: RING,
        height: RING,
        borderRadius: 9999,
        border: `2px solid ${COLORS.ringDot}`,
        background: COLORS.boxFill,
        position: "relative",
        zIndex: 1,
      }}
    />
  );
}

/** Empty rail cell (keeps the middle row's content aligned with stop rows). */
function RailSpacer() {
  return <span style={{ flexShrink: 0, width: RING }} />;
}

function StopRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, minHeight: ROW_H }}>{children}</div>
  );
}

function TimeBlock({ time, plus }: { time: string; plus?: string }) {
  return (
    <span style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: CARD.timePx, lineHeight: 1, whiteSpace: "nowrap" }}>
      {time}
      {plus ? (
        <sup
          style={{
            color: COLORS.plusRed,
            fontSize: "0.5em",
            fontWeight: 700,
            marginLeft: 6,
            top: "-0.5em",
          }}
        >
          {plus}
        </sup>
      ) : null}
    </span>
  );
}

function AirportBlock({ airport, code }: { airport: string; code: string }) {
  return (
    <span style={{ fontFamily: FONTS.sans, fontSize: CARD.airportPx, color: COLORS.text }}>
      {airport} <span style={{ color: COLORS.muted }}>({code})</span>
    </span>
  );
}

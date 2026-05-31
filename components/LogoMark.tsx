import type { Logo } from "@/lib/types";
import { COLORS } from "@/config/tokens";

/**
 * Clean, stylized airline marks in each brand's color. These are concept
 * placeholders kept in one map so they can be swapped for licensed logo files
 * later — replace a single function (or point it at an <img>/inline file).
 * All fills are explicit hex (no oklch) so they export faithfully.
 */
type MarkProps = { height: number };

function svgProps(height: number, vbW: number, vbH: number) {
  return {
    height,
    width: Math.round(height * (vbW / vbH)),
    viewBox: `0 0 ${vbW} ${vbH}`,
    role: "img" as const,
    "aria-hidden": true as const,
    style: { display: "block" as const },
  };
}

function Delta({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 48, 44)} fill="none">
      <polygon points="24,5 5,40 24,40" fill="#8E0E1C" />
      <polygon points="24,5 43,40 24,40" fill="#E01933" />
    </svg>
  );
}

function BA({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 58, 44)} fill="none">
      <path d="M4 26 C 18 14 38 13 54 9 C 41 21 23 26 7 31 Z" fill="#E40B2D" />
      <path d="M7 31 C 23 26 41 21 54 17 C 41 29 23 34 9 35 Z" fill="#2360A5" />
    </svg>
  );
}

function American({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 50, 44)} fill="none">
      {/* two rising wings — red over blue (the AA "flight symbol" feel) */}
      <path d="M8 38 L 28 9 L 33 9 L 13 38 Z" fill="#C8102E" />
      <path d="M21 38 L 41 9 L 46 9 L 26 38 Z" fill="#0B5DAA" />
    </svg>
  );
}

function JetBlue({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 40, 44)} fill="none">
      {/* swept tail fin */}
      <path d="M7 40 C 7 19 19 7 37 4 C 31 23 22 35 15 40 Z" fill="#00205B" />
      <path d="M16 40 C 17 26 23 17 33 11 C 29 24 23 33 18 40 Z" fill="#3A7DD8" />
    </svg>
  );
}

function United({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 44, 44)}>
      <circle cx="22" cy="22" r="18" fill="#1414BE" />
      <line x1="4" y1="22" x2="40" y2="22" stroke="#8FB4E8" strokeWidth="1.5" />
      <path d="M7.5 13 H36.5 M7.5 31 H36.5" stroke="#8FB4E8" strokeWidth="1.3" />
      <ellipse cx="22" cy="22" rx="8" ry="18" fill="none" stroke="#8FB4E8" strokeWidth="1.5" />
    </svg>
  );
}

function Virgin({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 52, 44)} fill="none">
      {/* bold red swoosh/wing */}
      <path d="M4 16 C 22 9 39 16 49 34 C 38 22 21 19 7 24 Z" fill="#E10A0A" />
    </svg>
  );
}

function Generic({ height }: MarkProps) {
  return (
    <svg {...svgProps(height, 46, 44)} fill="none">
      {/* paper-plane glyph */}
      <path d="M3 22 L 43 6 L 27 40 L 21 27 Z" fill={COLORS.text} />
      <path d="M21 27 L 43 6" stroke={COLORS.bg} strokeWidth="1.4" />
    </svg>
  );
}

const MARKS: Record<Logo, (p: MarkProps) => React.ReactElement> = {
  delta: Delta,
  ba: BA,
  american: American,
  jetblue: JetBlue,
  united: United,
  virgin: Virgin,
  generic: Generic,
};

export function LogoMark({ logo, height }: { logo: Logo; height: number }) {
  const Mark = MARKS[logo] ?? Generic;
  return <Mark height={height} />;
}

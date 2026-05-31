/**
 * Inline SVG icons used inside the captured card. Stroke uses the passed
 * `color` (default currentColor → inherits the parent's inline hex color), so
 * nothing here relies on Tailwind's oklch palette.
 */

type IconProps = { size?: number; color?: string };

export function ClockIcon({ size = 15, color = "currentColor" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      role="img"
      style={{ display: "block", flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function CirclePlusIcon({ size = 15, color = "currentColor" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      role="img"
      style={{ display: "block", flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8.2v7.6M8.2 12h7.6" />
    </svg>
  );
}

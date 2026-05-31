/** Shared formatting + time-math helpers (used by the generator and UI). */

/** Parse "10:40 AM" → minutes since midnight, or null if unparseable. */
export function parseClock(s: string): number | null {
  const m = s.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let h = parseInt(m[1], 10) % 12;
  const min = parseInt(m[2], 10);
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + min;
}

/** Minutes since midnight → "2:00 PM". */
export function formatClock(total: number): string {
  const min = ((total % 1440) + 1440) % 1440;
  const h24 = Math.floor(min / 60);
  const m = min % 60;
  const period = h24 < 12 ? "AM" : "PM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

/** Parse "11h 20m" → minutes, or null. */
export function parseDuration(s: string): number | null {
  const m = s.trim().match(/^(\d{1,2})h\s*(\d{1,2})m$/i);
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

/** Minutes → "11h 20m". */
export function formatDuration(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

/**
 * Given a departure clock and a duration, compute a plausible arrival clock and
 * whether it lands the next day. Note: real arrival times depend on time zones,
 * so this is a believable approximation for generated (fake) cards only.
 */
export function arriveFrom(
  depClock: string,
  durMin: number,
): { time: string; plus: "+1" | "" } {
  const dep = parseClock(depClock);
  if (dep === null) return { time: depClock, plus: "" };
  const total = dep + durMin;
  return { time: formatClock(total), plus: total >= 1440 ? "+1" : "" };
}

/** Filesystem-safe slug for download filenames. */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip combining diacritical marks (e.g. Cancún → cancun)
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

import type { DatePreset } from "./types";

export const TZ = "Africa/Kigali";
const DAY = 86_400_000;

const keyFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "2026-12-12" for an instant, in Kigali time. Same result on server and client. */
export function dateKeyOf(value: number | Date): string {
  const parts = keyFormat.formatToParts(value);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export const pad = (n: number) => n.toString().padStart(2, "0");
export const toISO = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

// A date key as UTC midnight (ms). All day maths below uses UTC, so the browser timezone never matters.
const dayStart = (key: string) => Date.parse(`${key}T00:00:00Z`);

export const formatPrice = (price: number) =>
  price >= 1000 && price % 1000 === 0 ? `${price / 1000}K` : price.toLocaleString("en-US");

export const priceLabel = (price: number | null) =>
  price === null ? "Tickets soon" : price === 0 ? "Free" : `From RWF ${formatPrice(price)}`;

export function matchesDatePreset(dateKey: string, preset: DatePreset, now = Date.now()): boolean {
  if (preset === "all") return true;

  const today = dayStart(dateKeyOf(now));
  const day = dayStart(dateKey);
  const weekStart = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY; // Monday
  const d = new Date(day);
  const td = new Date(today);

  switch (preset) {
    case "today":
      return day === today;
    case "tomorrow":
      return day === today + DAY;
    case "weekend": {
      const saturday = weekStart + 5 * DAY;
      return day >= saturday && day < saturday + 2 * DAY;
    }
    case "this-week":
      return day >= weekStart && day < weekStart + 7 * DAY;
    case "next-week":
      return day >= weekStart + 7 * DAY && day < weekStart + 14 * DAY;
    case "this-month":
      return d.getUTCFullYear() === td.getUTCFullYear() && d.getUTCMonth() === td.getUTCMonth();
    case "next-month": {
      const next = new Date(Date.UTC(td.getUTCFullYear(), td.getUTCMonth() + 1, 1));
      return d.getUTCFullYear() === next.getUTCFullYear() && d.getUTCMonth() === next.getUTCMonth();
    }
    case "this-year":
      return d.getUTCFullYear() === td.getUTCFullYear();
    case "next-year":
      return d.getUTCFullYear() === td.getUTCFullYear() + 1;
    default:
      return true;
  }
}

/**
 * relative = false gives a plain date (safe for server rendering).
 * relative = true adds "Today" / "Tomorrow", which depends on the clock, so only use it after mount.
 */
export function formatDateLabel(dateKey: string, relative = false, now = Date.now()): string {
  const day = dayStart(dateKey);
  const fmt = (opts: Intl.DateTimeFormatOptions) =>
    new Date(day).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

  if (relative) {
    const today = dayStart(dateKeyOf(now));
    const short = fmt({ day: "numeric", month: "short" });
    if (day === today) return `Today, ${short}`;
    if (day === today + DAY) return `Tomorrow, ${short}`;
  }
  return fmt({ day: "numeric", month: "short", year: "numeric" });
}
import { INTL, type Locale } from "@/lib/i18n/config";

const TZ = "Africa/Kigali";

export function formatRWF(value: number | string, currency = "RWF") {
  const n = typeof value === "string" ? Number(value) : value;
  if (currency === "RWF") {
    return `RWF ${new Intl.NumberFormat("en-US").format(Math.round(n))}`;
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n);
}

export function formatDate(value: string | Date, locale = "en-GB") {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date, locale = "en-GB") {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function dayParts(value: string | Date) {
  const d = typeof value === "string" ? new Date(value) : value;
  return {
    day: d.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
    year: d.toLocaleDateString("en-GB", { year: "numeric" }),
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    weekday: d.toLocaleDateString("en-GB", { weekday: "long" }),
  };
}

export function formatDuration(seconds: number) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function countdown(value: string | Date) {
  const target = typeof value === "string" ? new Date(value) : value;
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { done: true, days: 0, hours: 0, minutes: 0 };
  return {
    done: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
  };
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function excerptFrom(html: string, length = 160) {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

export function makeRef(prefix = "SIN") {
  const now = new Date();
  const stamp = `${now.getFullYear().toString().slice(2)}${(now.getMonth() + 1)
    .toString()
    .padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

/* data */


export function compact(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatEventDate(d: Date, locale: Locale = "en") {
  return new Intl.DateTimeFormat(INTL[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  }).format(d);
}

/** For the "8 OCT" date chip. */
export function dateBlock(d: Date, locale: Locale = "en") {
  return {
    day: new Intl.DateTimeFormat(INTL[locale], { day: "numeric", timeZone: TZ }).format(d),
    month: new Intl.DateTimeFormat(INTL[locale], { month: "short", timeZone: TZ }).format(d).toUpperCase(),
  };
}

export function timeAgo(d: Date, locale: Locale = "en") {
  const rtf = new Intl.RelativeTimeFormat(INTL[locale], { numeric: "auto" });
  const s = Math.max(1, Math.floor((Date.now() - d.getTime()) / 1000));
  if (s < 60) return rtf.format(-s, "second");
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  return rtf.format(-Math.floor(s / 86400), "day");
}
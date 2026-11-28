import { INTL, type Locale } from "@/lib/i18n/config";

const TZ = "Africa/Kigali";

function ordinal(n: number) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10]}`;
}

/** "24th Jul 26 - 22:18" (Kigali time). Call it on the server so server and browser always match. */
export function formatStamp(input: Date | string, locale: Locale) {
  const d = typeof input === "string" ? new Date(input) : input;
  const day = Number(new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: TZ }).format(d));
  const month = new Intl.DateTimeFormat(INTL[locale], { month: "short", timeZone: TZ }).format(d);
  const year = new Intl.DateTimeFormat("en-GB", { year: "2-digit", timeZone: TZ }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ }).format(d);
  return `${locale === "en" ? ordinal(day) : day} ${month} ${year} - ${time}`;
}
const TZ = "Africa/Kigali";

const full = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const keyFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function kigaliParts(input: Date | string | number) {
  const d = new Date(input);
  const o: Record<string, string> = {};
  for (const p of full.formatToParts(d)) o[p.type] = p.value;
  return {
    weekday: o.weekday,
    day: Number(o.day),
    monthLong: o.month,
    month: o.month.slice(0, 3).toUpperCase(),
    year: o.year,
    time: `${o.hour}:${o.minute}`,
    key: keyFmt.format(d),
  };
}

export function ordinal(n: number) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/** "Friday, 20th → Saturday, 21st"  or  "Friday, 20th November 2026" */
export function dateLine(start: Date | string | number, end?: Date | string | number | null) {
  const s = kigaliParts(start);
  if (end) {
    const e = kigaliParts(end);
    if (e.key !== s.key) {
      return `${s.weekday}, ${ordinal(s.day)} → ${e.weekday}, ${ordinal(e.day)}`;
    }
  }
  return `${s.weekday}, ${ordinal(s.day)} ${s.monthLong} ${s.year}`;
}
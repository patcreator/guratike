import Link from "next/link";
import type { EventItem } from "@/lib/events/types";

const TZ = "Africa/Kigali";
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TZ,
});
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TZ,
});

function price(p: number | null): string {
  if (p === null) return "Tickets soon";
  if (p === 0) return "Free";
  return `From RWF ${p.toLocaleString("en-US")}`;
}

export function EventGridCard({ e }: { e: EventItem }) {
  return (
    <Link
      href={`/events/${e.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition hover:-translate-y-0.5 hover:border-yellow-400"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-yellow-400/30 to-[var(--line)]">
        {e.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={e.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : null}
        {e.categoryName ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
            {e.categoryName}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-yellow-500">
          {dateFmt.format(e.startsAt)} · {timeFmt.format(e.startsAt)}
        </p>
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[var(--text)]">
          {e.title}
        </h3>
        <p className="line-clamp-1 text-sm text-[var(--muted)]">
          {[e.venue, e.city].filter(Boolean).join(", ")}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="truncate text-xs text-[var(--muted)]">{e.organizer}</span>
          <span className="shrink-0 text-sm font-semibold text-[var(--text)]">
            {price(e.price)}
          </span>
        </div>
      </div>
    </Link>
  );
}
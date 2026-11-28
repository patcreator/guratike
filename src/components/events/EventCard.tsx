"use client";

import { MapPin, Tag } from "lucide-react";
import { useCountdown, useMounted } from "@/components/ui/hooks";
import { T } from "@/components/ui/theme";
import { formatDateLabel, priceLabel } from "@/lib/events/date-helpers";
import type { EventItem } from "@/lib/events/types";
import { cn } from "@/lib/format";

// Defined outside CountdownPill so React doesn't recreate them on every tick
function Seg({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center leading-tight">
      <span className="text-base font-bold tabular-nums">{value}</span>
      <span className="text-[10px] text-gray-300">{label}</span>
    </div>
  );
}
const Sep = () => <span className="-mt-3 text-base font-bold">:</span>;

export function CountdownPill({ startsAt }: { startsAt: number }) {
  const { ended, d, h, m, s } = useCountdown(startsAt);

  if (ended) {
    return (
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-xl bg-black/75 px-3 py-2 text-white backdrop-blur-sm">
        <span className="h-2.5 w-2.5 rounded-full bg-gray-500" />
        <span className="text-sm font-bold">Ended</span>
      </div>
    );
  }

  return (
    <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-xl bg-black/75 px-3 py-1.5 text-white backdrop-blur-sm">
      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-orange-500" />
      {d > 0 && (
        <>
          <Seg value={d} label="Days" />
          <Sep />
        </>
      )}
      <Seg value={h} label="Hrs" />
      <Sep />
      <Seg value={m} label="Min" />
      <Sep />
      <Seg value={s} label="Sec" />
    </div>
  );
}

export function EventCard({
  event,
  onSelect,
}: {
  event: EventItem;
  onSelect: (e: EventItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className={cn(
        "group block w-full cursor-pointer overflow-hidden rounded-3xl border text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl",
        T.card,
        T.border,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <CountdownPill startsAt={event.startsAt} />
      </div>

      <div className="p-4">
        <div className={cn("mb-2 flex items-center gap-2", T.text)}>
          <MapPin size={18} className="shrink-0" />
          <span className="truncate text-sm">{event.venue}</span>
        </div>

        <h3 className="mb-4 line-clamp-2 text-lg font-bold leading-snug">{event.title}</h3>

        <div className="flex items-center justify-between gap-2">
          <div className={cn("flex min-w-0 items-center gap-2 rounded-full pr-3", T.field)}>
            {event.organizerAvatar ? (
              <img src={event.organizerAvatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-xs font-bold text-black">
                {event.organizer.charAt(0)}
              </div>
            )}
            <span className="truncate text-xs font-semibold">{event.organizer}</span>
          </div>

          <div className={cn("flex shrink-0 items-center gap-1.5 text-sm", T.muted)}>
            <Tag size={16} />
            <span>{priceLabel(event.price)}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

export function ActiveEventCard({
  event,
  onSelect,
}: {
  event: EventItem;
  onSelect: (e: EventItem) => void;
}) {
  const mounted = useMounted();
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left shadow-sm transition-all hover:border-yellow-400",
        T.card,
        T.border,
      )}
    >
      <img src={event.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <div className={cn("mb-0.5 flex items-center gap-1 text-[11px]", T.muted)}>
          <MapPin size={11} /> <span className="truncate">{event.venue}</span>
        </div>
        <h4 className="mb-1 truncate text-sm font-bold">{event.title}</h4>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="whitespace-nowrap font-bold text-yellow-500">{priceLabel(event.price)}</span>
          <span className={cn("whitespace-nowrap rounded px-1.5 py-0.5 text-[10px]", T.field, T.muted)}>
            {formatDateLabel(event.dateKey, mounted)}
          </span>
        </div>
      </div>
    </button>
  );
}
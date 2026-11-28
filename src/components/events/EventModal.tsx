"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import { ArrowRight, CalendarDays, Loader2, MapPin, Tag } from "lucide-react";
import { TicketBooking } from "@/app/(site)/events/[slug]/TicketBooking";
import { CountdownPill } from "@/components/events/EventCard";
import { useMounted } from "@/components/ui/hooks";
import { Modal } from "@/components/ui/Modal";
import { T } from "@/components/ui/theme";
import { formatDateLabel, priceLabel } from "@/lib/events/date-helpers";
import type { EventItem } from "@/lib/events/types";
import { cn } from "@/lib/format";

type BookingProps = ComponentProps<typeof TicketBooking>;
type Booking = {
  event: BookingProps["event"] & { description?: string | null; tagline?: string | null };
  tiers: BookingProps["tiers"];
};
type Status = "loading" | "ready" | "error";

export function EventModal({ event, onClose }: { event: EventItem | null; onClose: () => void }) {
  const mounted = useMounted();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  const slug = event?.slug;
  const startsAt = event?.startsAt;
  // Depends on the clock, so only evaluated after mount
  const ended = mounted && startsAt !== undefined && startsAt <= Date.now();

  // Load tickets every time a card is opened (stock is always fresh).
  // Ended events never load tickets at all.
  useEffect(() => {
    if (!slug) return;
    if (startsAt !== undefined && startsAt <= Date.now()) {
      setBooking(null);
      return;
    }
    const ac = new AbortController();
    setBooking(null);
    setStatus("loading");
    fetch(`/api/events/${encodeURIComponent(slug)}/booking`, { signal: ac.signal, cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then((d: Booking) => {
        setBooking(d);
        setStatus("ready");
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setStatus("error");
      });
    return () => ac.abort();
  }, [slug, startsAt, attempt]);

  const description = booking?.event.description || booking?.event.tagline || null;
  const isPast = ended || booking?.event.status === "past";

  return (
    <Modal open={!!event} onClose={onClose} label={event?.title ?? "Event"}>
      {event && (
        <div className="grid md:grid-cols-[2fr_3fr]">
          {/* Left: image */}
          <div className="relative h-56 md:h-auto md:min-h-[520px]">
            <img
              src={event.image}
              alt={event.title}
              className={cn("absolute inset-0 h-full w-full object-cover", ended && "grayscale")}
            />
            <CountdownPill startsAt={event.startsAt} />
          </div>

          {/* Right: details + tickets */}
          <div className="flex flex-col p-5 md:p-8">
            {event.categoryName && (
              <span className="mb-2 text-xs font-bold uppercase tracking-wider text-yellow-500">
                {event.categoryName}
              </span>
            )}
            <h2 className="mb-3 pr-8 text-2xl font-bold leading-snug">{event.title}</h2>

            <div className="mb-4 flex items-center gap-2">
              {event.organizerAvatar ? (
                <img src={event.organizerAvatar} alt="" className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-400 text-sm font-bold text-black">
                  {event.organizer.charAt(0)}
                </div>
              )}
              <div>
                <p className={cn("text-[11px]", T.muted)}>Organized by</p>
                <p className="text-sm font-semibold">{event.organizer}</p>
              </div>
            </div>

            {description && (
              <p className={cn("mb-4 line-clamp-4 whitespace-pre-line text-sm leading-relaxed", T.muted)}>
                {description}
              </p>
            )}

            <ul className={cn("mb-5 space-y-2 text-sm", T.muted)}>
              <li className="flex items-center gap-2">
                <CalendarDays size={16} className="shrink-0" />
                {formatDateLabel(event.dateKey, mounted)}
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="shrink-0" />
                {event.venue}, {event.city}
              </li>
              {!ended && (
                <li className="flex items-center gap-2">
                  <Tag size={16} className="shrink-0" />
                  {priceLabel(event.price)}
                </li>
              )}
            </ul>

            {/* Tickets */}
            <div className="mb-4">
              {isPast ? (
                <div className={cn("rounded-2xl border p-5 text-center text-sm", T.border, T.muted)}>
                  This event has ended. Tickets are no longer available.
                </div>
              ) : (
                <>
                  {status === "loading" && (
                    <div className={cn("flex items-center justify-center gap-2 rounded-2xl border py-10 text-sm", T.border, T.muted)}>
                      <Loader2 size={16} className="animate-spin" /> Loading tickets…
                    </div>
                  )}

                  {status === "error" && (
                    <div className={cn("rounded-2xl border p-5 text-center text-sm", T.border, T.muted)}>
                      <p>Could not load tickets.</p>
                      <button
                        type="button"
                        onClick={() => setAttempt((n) => n + 1)}
                        className="mt-3 cursor-pointer rounded-lg bg-yellow-400 px-4 py-2 text-xs font-bold text-black hover:bg-yellow-300"
                      >
                        Try again
                      </button>
                    </div>
                  )}

                  {status === "ready" && booking && (
                    <TicketBooking key={booking.event.id} event={booking.event} tiers={booking.tiers} />
                  )}
                </>
              )}
            </div>

            <Link
              href={`/events/${event.slug}`}
              className={cn(
                "mt-auto flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition-colors hover:border-yellow-400",
                T.border,
              )}
            >
              View all details <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
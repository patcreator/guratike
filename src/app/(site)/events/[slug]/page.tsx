import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, MapPin, Play, Sparkles, Ticket, ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import { TicketBooking } from "./TicketBooking";
import { StickyAside } from "./StickyAside";
import { StartsIn } from "@/components/events/StartsIn";
import { EventActions } from "@/components/events/EventActions";
import { EventGridCard } from "@/components/events/EventGridCard";
import { getEventBySlug, getSite, getMedia } from "@/lib/queries";
import { getHomeFeed } from "@/lib/event-feed";
import { dayParts } from "@/lib/format";
import { dateLine, kigaliParts } from "@/lib/events/detail-format";
import type { EventItem } from "@/lib/events/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getEventBySlug(slug).catch(() => null);
  if (!data) return { title: "Event not found" };
  const { event } = data;
  return {
    title: `${event.title} - ${dayParts(event.startsAt).day} ${dayParts(event.startsAt).month}`,
    description: event.tagline || event.description?.slice(0, 155),
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      title: event.title,
      description: event.tagline ?? undefined,
      images: [{ url: event.coverUrl || "/images/hero-stage.jpg" }],
      type: "website",
    },
  };
}

const chip =
  "inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--text)]";
const glass =
  "rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur-xl";
const h2 = "text-xl font-bold text-[var(--text)]";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getEventBySlug(slug).catch(() => null);
  if (!data) notFound();
  const { event, tiers } = data;

  const [site, media, feed] = await Promise.all([
    getSite().catch(() => ({
      payments: { enabled: ["mtn", "airtel", "visa", "mastercard", "pesapal", "pawapay"] },
    })),
    getMedia().catch(() => []),
    getHomeFeed().catch(() => ({ events: [] as EventItem[], categories: [] })),
  ]);

  /* optional fields: read defensively so a missing column never breaks the page */
  const x = event as unknown as Record<string, unknown>;
  const str = (k: string) => (typeof x[k] === "string" && x[k] ? (x[k] as string) : null);

  const startMs = new Date(event.startsAt).getTime();
  const endRaw = x.endsAt;
  const endParsed = endRaw ? new Date(endRaw as string | Date).getTime() : NaN;
  const endMs = Number.isFinite(endParsed) ? endParsed : null;
  const doorsRaw = x.doorsAt;
  const doorsOk = doorsRaw && Number.isFinite(new Date(doorsRaw as string | Date).getTime());

  const start = kigaliParts(startMs);
  const end = endMs ? kigaliParts(endMs) : null;

  const organizerName = str("organizerName");
  const organizerUsername = str("organizerUsername");
  const organizerAvatar = str("organizerAvatar");
  const categoryName = str("categoryName");
  const categorySlug = str("categorySlug");
  const featured = x.featured === true;

  const cover = event.coverUrl || "/images/hero-stage.jpg";
  const isPast = event.status === "past";

  const lat = Number(x.latitude);
  const lng = Number(x.longitude);
  const hasCoords = x.latitude != null && x.longitude != null && Number.isFinite(lat) && Number.isFinite(lng);
  const mapQuery = hasCoords
    ? `${lat},${lng}`
    : [event.venue, event.city, event.country].filter(Boolean).join(", ");
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  const gallery: string[] = Array.isArray(event.gallery) ? event.gallery : [];
  const videoIds: string[] = Array.isArray(event.videos) ? event.videos : [];
  const videos = media.filter(
    (m) =>
      m.type === "video" &&
      (videoIds.includes(m.externalId || "") || videoIds.some((id) => m.url.includes(id))),
  );

  const others = feed.events.filter((e) => e.slug !== event.slug);
  const same = (e: EventItem) => !!categorySlug && e.categorySlug === categorySlug;
  const related = [...others.filter(same), ...others.filter((e) => !same(e))].slice(0, 4);

  const place = [event.city, event.country].filter(Boolean).join(", ");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-x-10 lg:gap-y-10">
        {/* ───────── hero ───────── */}
        <section className="relative isolate overflow-hidden rounded-3xl border border-[var(--line)] bg-black lg:col-start-1 lg:row-start-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/60 to-black/20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          <div className="flex min-h-[22rem] flex-col gap-6 p-6 sm:p-10">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/events"
                className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-white/80 transition hover:text-white"
              >
                <ChevronLeft size={18} /> Back to events
              </Link>
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-2 py-1">
                <EventActions
                  slug={event.slug}
                  title={`${event.title} - ${event.venue}`}
                  path={`/events/${event.slug}`}
                />
              </div>
            </div>

            <div className="mt-auto space-y-4">
              <div className="flex flex-wrap gap-2">
                {featured && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-xs font-semibold text-black">
                    <Sparkles size={14} /> Featured
                  </span>
                )}
                {categoryName && (
                  <Link
                    href={categorySlug ? `/events?category=${encodeURIComponent(categorySlug)}` : "/events"}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur transition hover:border-orange-400"
                  >
                    <Ticket size={14} className="text-orange-400" /> {categoryName}
                  </Link>
                )}
              </div>

              <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
                {event.title}
              </h1>
              {event.tagline && (
                <p className="max-w-2xl text-base text-white/75 sm:text-lg">{event.tagline}</p>
              )}

              <div className={`${glass} w-fit max-w-full p-2`}>
                <div className="origin-left [zoom:0.75]">
                  <StartsIn startsAt={startMs} endsAt={endMs} />
                </div>
              </div>

              <div className="flex flex-col gap-2 text-sm text-white sm:flex-row sm:flex-wrap sm:gap-x-6">
                <p className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-orange-400" />
                  <span className="font-semibold">{dateLine(startMs, endMs)}</span>
                </p>
                <p className="flex items-center gap-2 text-white/80">
                  <Clock size={16} className="text-orange-400" />
                  {start.time}
                  {end ? ` – ${end.time}` : ""} CAT
                  {doorsOk ? ` · Doors ${kigaliParts(doorsRaw as string | Date).time}` : ""}
                </p>
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition hover:text-orange-400"
                >
                  <MapPin size={16} className="text-orange-400" />
                  <span className="font-semibold">{event.venue}</span>
                  {place ? <span className="text-white/70">· {place}</span> : null}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── tickets: right column, sticky, full height (no inner scroll) ───────── */}
        <StickyAside
          id="tickets"
          className="scroll-mt-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:self-start"
        >
          {isPast ? (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl">
              <Ticket size={24} className="text-orange-500" />
              <h3 className="mt-3 text-xl font-extrabold text-[var(--text)]">
                This event has ended.
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Thank you to everyone who came. The next dates are already on sale.
              </p>
              <Link
                href="/events"
                className="mt-4 inline-block rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-black"
              >
                See upcoming events
              </Link>
            </div>
          ) : (
            <TicketBooking
              event={JSON.parse(JSON.stringify(event))}
              tiers={JSON.parse(JSON.stringify(tiers))}
              paymentMethods={site.payments?.enabled ?? ["mtn", "airtel", "visa", "mastercard"]}
            />
          )}
        </StickyAside>

        {/* ───────── details ───────── */}
        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-2">
          {event.description && (
            <section>
              <h2 className={h2}>About this event</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line leading-relaxed text-[var(--muted)]">
                {event.description}
              </p>
            </section>
          )}

          {organizerName && (
            <section>
              <h2 className={h2}>Organizer</h2>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  {organizerAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={organizerAvatar}
                      alt=""
                      className="h-12 w-12 rounded-full border-2 border-orange-500 object-cover"
                    />
                  ) : (
                    <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-orange-500 bg-orange-500/15 font-bold text-orange-500">
                      {organizerName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <p className="min-w-0 truncate font-semibold text-[var(--text)]">{organizerName}</p>
                </div>
                {organizerUsername && (
                  <div className="flex gap-3">
                    <Link
                      href={`/organizers/${organizerUsername}`}
                      className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-2 text-sm font-semibold text-[var(--text)] transition hover:border-orange-500"
                    >
                      View profile
                    </Link>
                    <Link
                      href={`/organizers/${organizerUsername}`}
                      className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-black transition hover:brightness-110"
                    >
                      Follow
                    </Link>
                  </div>
                )}
              </div>
            </section>
          )}

          {gallery.length > 0 && (
            <section>
              <h2 className={h2}>Gallery</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map((g, i) => (
                  <div key={i} className="overflow-hidden rounded-2xl border border-[var(--line)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={g}
                      alt=""
                      loading="lazy"
                      className="aspect-square w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {videos.length > 0 && (
            <section>
              <h2 className={h2}>Videos</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {videos.map((v) => (
                  <a
                    key={v.id}
                    href={`/events/${event.slug}?v=${v.id}`}
                    className="group relative aspect-video overflow-hidden rounded-2xl border border-[var(--line)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.thumbnailUrl || "/images/news-crowd.jpg"}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <span className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-3">
                      <span className="font-semibold text-white">{v.title}</span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-500 text-black">
                        <Play size={16} fill="currentColor" />
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <h2 className={h2}>Location</h2>
                <p className="mt-1 truncate text-sm text-[var(--muted)]">
                  {event.venue}
                  {place ? `, ${place}` : ""}
                </p>
              </div>
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-orange-500 hover:underline"
              >
                Open in Google Maps <ArrowUpRight size={14} />
              </a>
            </div>
            <div className="mt-4 overflow-hidden rounded-3xl border border-[var(--line)]">
              <iframe
                title={`Map of ${event.venue}`}
                src={mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border-0 dark:[filter:invert(0.92)_hue-rotate(180deg)]"
              />
            </div>
          </section>
        </div>
      </div>

      {/* related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-[var(--text)]">Other events you may like</h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((e) => (
              <li key={e.id}>
                <EventGridCard e={e} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* app promo */}
      <section className="mt-16 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 sm:p-12">
        <h2 className="max-w-xl text-3xl font-extrabold leading-tight text-[var(--text)] sm:text-4xl">
          Discover shows and events you’ll love
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-[var(--muted)]">
          Find what’s happening around you, connect with people who share your interests,
          and keep all your tickets in one place.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {["App Store", "Play Store"].map((s) => (
            <span key={s} className="rounded-xl border border-[var(--line)] px-5 py-2.5 text-left">
              <span className="block text-[0.65rem] uppercase tracking-wide text-[var(--muted)]">
                Coming soon on the
              </span>
              <span className="block text-lg font-bold text-[var(--text)]">{s}</span>
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
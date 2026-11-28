
import {
  and,
  desc,
  eq,
} from "drizzle-orm";

import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Info,
  Link2,
  MapPin,
  Pencil,
  RefreshCw,
  ScanLine,
  Users,
} from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { db } from "@/db";
import {
  events,
  organizers,
  orders,
  ticketTypes,
  tickets,
} from "@/db/schema";

import { requireOrganizer } from "@/lib/auth/organizer";

import EventCustomers from "@/app/organizer/(dashboard)/events/[slug]/event-customers";

const card =
  "rounded-2xl border border-[var(--line)] bg-[var(--surface)]";

const muted = "text-[var(--muted)]";

function money(value: number | string | null | undefined) {
  return new Intl.NumberFormat("en-US").format(Number(value || 0));
}

function date(value: Date | null | undefined) {
  if (!value) return "Not specified";

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Kigali",
  }).format(value);
}

function time(value: Date | null | undefined) {
  if (!value) return "";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Kigali",
  }).format(value);
}

export default async function OrganizerEventDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { organizer } = await requireOrganizer();

  const [event] = await db
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      tagline: events.tagline,
      description: events.description,
      venue: events.venue,
      address: events.address,
      city: events.city,
      country: events.country,
      latitude: events.latitude,
      longitude: events.longitude,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      doorsAt: events.doorsAt,
      status: events.status,
      coverUrl: events.coverUrl,
      ussdCode: events.ussdCode,
      published: events.published,
      createdAt: events.createdAt,
      organizerName: organizers.name,
      organizerUsername: organizers.username,
      organizerAvatar: organizers.avatarUrl,
    })
    .from(events)
    .leftJoin(organizers, eq(events.organizerId, organizers.id))
    .where(
      and(
        eq(events.slug, slug),
        eq(events.organizerId, organizer.id),
      ),
    )
    .limit(1);

  if (!event) notFound();

  const [ticketRows, customerRows] = await Promise.all([
    db
      .select()
      .from(ticketTypes)
      .where(eq(ticketTypes.eventId, event.id))
      .orderBy(ticketTypes.sortOrder),

    db
      .select({
        ticketId: tickets.id,
        ticketCode: tickets.code,
        holderName: tickets.holderName,
        tierName: tickets.tierName,
        ticketStatus: tickets.status,
        checkedInAt: tickets.checkedInAt,
        createdAt: tickets.createdAt,
        orderId: orders.id,
        customerName: orders.customerName,
        email: orders.email,
        phone: orders.phone,
        total: orders.total,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.status,
      })
      .from(tickets)
      .innerJoin(orders, eq(tickets.orderId, orders.id))
      .where(eq(tickets.eventId, event.id))
      .orderBy(desc(tickets.createdAt)),
  ]);

  const paidOrders = customerRows.filter(
    (row) =>
      row.paymentStatus === "paid" ||
      row.paymentStatus === "completed",
  );

  const totalSales = paidOrders.reduce(
    (sum, row) => sum + Number(row.total || 0),
    0,
  );

  const scannedTickets = customerRows.filter(
    (row) =>
      row.ticketStatus === "used" ||
      row.checkedInAt !== null,
  ).length;

  const totalTickets = customerRows.length;

  const inAppSales = paidOrders
    .filter((row) =>
      ["mtn", "airtel", "mobile_money", "card", "pesapal", "pawapay"].some(
        (method) =>
          (row.paymentMethod || "").toLowerCase().includes(method),
      ),
    )
    .reduce((sum, row) => sum + Number(row.total || 0), 0);

  const cashSales = paidOrders
    .filter((row) =>
      (row.paymentMethod || "").toLowerCase().includes("cash"),
    )
    .reduce((sum, row) => sum + Number(row.total || 0), 0);

  const posSales = paidOrders
    .filter((row) =>
      (row.paymentMethod || "").toLowerCase().includes("pos"),
    )
    .reduce((sum, row) => sum + Number(row.total || 0), 0);

  const maxTickets = ticketRows.reduce(
    (sum, ticket) => sum + ticket.quantityTotal,
    0,
  );

  const reservedTickets = ticketRows.reduce(
    (sum, ticket) => sum + ticket.quantitySold,
    0,
  );

  const publicUrl = `/events/${event.slug}`;

  const customers = customerRows.map((row) => ({
    id: row.ticketId,
    name: row.customerName || row.holderName || "Unknown",
    email: row.email || "",
    phone: row.phone || "",
    code: row.ticketCode,
    ticket: row.tierName,
    status:
      row.ticketStatus === "used" || row.checkedInAt
        ? "Scanned"
        : "Not Scanned",
    amount: Number(row.total || 0),
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen space-y-5 bg-[var(--bg)] pb-12 text-[var(--text)]">
      {/* Action bar */}
      <div className={`${card} flex flex-wrap items-center justify-between gap-4 p-4`}>
        <Link
          href="/organizer/events"
          className="inline-flex items-center gap-3 text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft size={22} />
          Back
        </Link>

        <div className="flex flex-wrap items-center gap-2">

          <Link
            href={`/organizer/events/${event.slug}`}
            className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-3 hover:bg-[var(--surface-2)]"
          >
            <RefreshCw size={17} />
            Reload
          </Link>

          <Link
            href={`/organizer/events/${event.slug}/collaborators`}
            className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-3 hover:bg-[var(--surface-2)]"
          >
            <Users size={17} />
            Collaborate
          </Link>

          <Link
            href={publicUrl}
            target="_blank"
            className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-3 hover:bg-[var(--surface-2)]"
          >
            <Link2 size={17} />
            Public Link
          </Link>

          <Link
            href={`/organizer/events/${event.slug}/check-in`}
            className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-3 hover:bg-[var(--surface-2)]"
          >
            <ScanLine size={17} />
            Check In
          </Link>

          <Link
            href={`/organizer/events/${event.slug}/edit`}
            className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 font-medium text-[var(--accent-fg)] hover:opacity-90"
          >
            <Pencil size={17} />
            Edit Event
          </Link>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.55fr_1fr]">

        {/* LEFT */}
        <div className="min-w-0 space-y-6">

          {/* Cover */}
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]">
            {event.coverUrl ? (
              <Image
                src={event.coverUrl}
                alt={event.title}
                fill
                priority
                unoptimized
                className="object-cover"
                sizes="(max-width: 1280px) 100vw, 65vw"
              />
            ) : (
              <div className={`flex h-full items-center justify-center ${muted}`}>
                No event cover image
              </div>
            )}
          </div>

          {/* Event heading */}
          <div className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-1 text-sm text-[var(--accent)]">
                Event #{event.id}
              </span>

              <span className={`text-sm ${muted}`}>
                Event ID: {event.id}
              </span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight">
              {event.title}
            </h1>

            {event.tagline && (
              <p className={`text-lg ${muted}`}>
                {event.tagline}
              </p>
            )}

            <div className="flex items-center gap-3">
              {event.organizerAvatar ? (
                <Image
                  src={event.organizerAvatar}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-10 items-center justify-center rounded-full bg-[var(--surface-2)]">
                  {event.organizerName?.charAt(0) || "O"}
                </div>
              )}

              <div>
                <p className={`text-sm ${muted}`}>Created by</p>
                <p className="font-medium">
                  @{event.organizerUsername || event.organizerName || "Organizer"}
                </p>
              </div>
            </div>

            {/* Date */}
            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                <CalendarDays className="text-[var(--accent)]" size={25} />
              </div>

              <div>
                <p className="font-semibold">{date(event.startsAt)}</p>
                <p className="text-sm text-[var(--accent)]">
                  {time(event.startsAt)}
                  {event.endsAt ? ` – ${time(event.endsAt)}` : ""}
                </p>
              </div>
            </div>

            {/* Description */}
            <section className="space-y-3">
              <h2 className={`border-b border-[var(--line)] pb-3 font-semibold ${muted}`}>
                About Event
              </h2>

              <div className="whitespace-pre-wrap leading-7">
                {event.description || "No event description provided."}
              </div>
            </section>
          </div>

          {/* Customers */}
          <EventCustomers customers={customers} />
        </div>

        {/* RIGHT */}
        <aside className="space-y-5">

          {/* USSD */}
          <section className={`${card} p-6`}>
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <h2 className="text-xl font-semibold">USSD Code</h2>
              <Info size={20} className={muted} />
            </div>

            <div className="flex items-center gap-3 pt-7">
              <p className="text-2xl font-semibold">
                {event.ussdCode
                  ? `*669*${event.ussdCode}#`
                  : "Not configured"}
              </p>

              {event.ussdCode && (
                <a
                  href={`tel:*669*${event.ussdCode}%23`}
                  className="text-[var(--accent)]"
                  title="Open dialer"
                >
                  <ExternalLink size={20} />
                </a>
              )}
            </div>
          </section>

          {/* Sales */}
          <div className="grid grid-cols-2 gap-3">
            <Metric title="Total Sales" value={money(totalSales)} />
            <Metric title="Net In-App Sales" value={money(inAppSales)} />
            <Metric title="Cash Sales" value={money(cashSales)} />
            <Metric title="POS Sales" value={money(posSales)} />
          </div>

          {/* Traffic */}
          <section className={`${card} overflow-hidden`}>
            <div className="border-b border-[var(--line)] p-5">
              <h2 className="text-xl font-semibold">Traffic</h2>
            </div>

            <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 p-6 text-center">
              <Info size={30} className={muted} />

              <p className="font-medium">
                Traffic analytics unavailable
              </p>

              <p className={`max-w-xs text-sm ${muted}`}>
                Page-view tracking has not been configured for this event yet.
              </p>
            </div>
          </section>

          {/* Ticket summary */}
          <section className={`${card} overflow-hidden`}>
            <div className="border-b border-[var(--line)] p-5">
              <h2 className="text-xl font-semibold">Tickets summary</h2>
            </div>

            <div className="grid grid-cols-2 gap-5 p-6">
              <div className="flex items-center justify-center">
                <div className="flex size-36 items-center justify-center rounded-full border-[5px] border-[var(--accent)]">
                  <span className="text-3xl font-semibold">
                    {maxTickets
                      ? `${Math.round((totalTickets / maxTickets) * 100)}%`
                      : "0%"}
                  </span>
                </div>
              </div>

              <div className="space-y-5">
                <SummaryItem value={maxTickets} label="Max tickets" />
                <SummaryItem value={reservedTickets} label="Reserved tickets" />
                <SummaryItem value={scannedTickets} label="Scanned tickets" />
                <SummaryItem value="0 RWF" label="Consumed amount" />
              </div>
            </div>
          </section>

          {/* Venue */}
          <section className={`${card} overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <h2 className="text-xl font-semibold">Event Venue</h2>

              <Link
                href={`/organizer/events/${event.slug}/edit`}
                className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 hover:bg-[var(--surface-2)]"
              >
                <Pencil size={16} />
                Edit
              </Link>
            </div>

            <div className="flex min-h-[200px] items-center justify-center bg-[var(--surface-2)]">
              {event.latitude !== null && event.longitude !== null ? (
                <a
                  href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[var(--accent)]"
                >
                  <MapPin size={24} />
                  View location on map
                </a>
              ) : (
                <MapPin size={32} className="text-[var(--accent)]" />
              )}
            </div>

            <div className="flex items-center gap-3 p-5">
              <MapPin className="text-[var(--accent)]" size={22} />

              <div>
                <p className="font-medium">{event.venue}</p>
                <p className={`text-sm ${muted}`}>
                  {[event.address, event.city, event.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>
          </section>

        </aside>
      </div>
    </div>
  );
}

function Metric({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className={`${card} min-h-[140px] p-5`}>
      <p className="text-sm text-[var(--muted)]">{title}</p>
      <p className="mt-3 text-2xl font-semibold">
        {value}
      </p>
      <p className="mt-2 text-sm text-[var(--accent)]">RWF</p>
    </div>
  );
}

function SummaryItem({
  value,
  label,
}: {
  value: string | number;
  label: string;
}) {
  return (
    <div>
      <p className="text-lg font-medium">{value}</p>
      <p className="text-sm text-[var(--muted)]">{label}</p>
    </div>
  );
}

import { and, asc, desc, eq, gte, inArray, lt, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, orders, ticketTypes, tickets } from "@/db/schema";

// Order statuses that count as money received. Change to match what your checkout writes.
export const PAID_STATUSES = ["paid", "completed"];

const DAY = 86_400_000;

export type AnalyticsParams = { currency?: string; from?: string; to?: string };

function parseDay(s?: string) {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}
const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function getAnalytics(organizerId: number, params: AnalyticsParams) {
  const today = parseDay(iso(new Date()))!;
  let to = parseDay(params.to) ?? today;
  let from = parseDay(params.from) ?? new Date(to.getTime() - 29 * DAY);
  if (from > to) [from, to] = [to, from];
  if (to.getTime() - from.getTime() > 366 * DAY) from = new Date(to.getTime() - 366 * DAY);
  const upper = new Date(to.getTime() + DAY); // `to` is inclusive

  const currencyRows = await db
    .selectDistinct({ currency: ticketTypes.currency })
    .from(ticketTypes)
    .innerJoin(events, eq(events.id, ticketTypes.eventId))
    .where(eq(events.organizerId, organizerId));
  const found = currencyRows.map((r) => r.currency);
  const currency = params.currency && found.includes(params.currency) ? params.currency : (found[0] ?? "RWF");
  const currencies = found.length ? found : [currency];

  const soldWhere = and(
    eq(events.organizerId, organizerId),
    inArray(orders.status, PAID_STATUSES),
    ne(tickets.status, "void"),
    eq(ticketTypes.currency, currency),
    gte(tickets.createdAt, from),
    lt(tickets.createdAt, upper),
  );

  // Totals
  const [totals] = await db
    .select({
      sales: sql<string>`coalesce(sum(${ticketTypes.price}), 0)`,
      ticketsSold: sql<number>`count(${tickets.id})::int`,
      customers: sql<number>`count(distinct lower(${orders.email}))::int`,
    })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .innerJoin(ticketTypes, eq(ticketTypes.id, tickets.ticketTypeId))
    .where(soldWhere);

  const [eventCount] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(events)
    .where(eq(events.organizerId, organizerId));

  // Sales per day (gaps filled with 0)
  const day = sql<string>`to_char(date_trunc('day', ${tickets.createdAt}), 'YYYY-MM-DD')`;
  const dayRows = await db
    .select({
      day,
      sales: sql<string>`coalesce(sum(${ticketTypes.price}), 0)`,
      tickets: sql<number>`count(${tickets.id})::int`,
    })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .innerJoin(ticketTypes, eq(ticketTypes.id, tickets.ticketTypeId))
    .where(soldWhere)
    .groupBy(day)
    .orderBy(day);

  const byDay = new Map(dayRows.map((r) => [r.day, r]));
  const series: { day: string; label: string; sales: number; tickets: number }[] = [];
  for (let t = from.getTime(); t <= to.getTime(); t += DAY) {
    const k = iso(new Date(t));
    const r = byDay.get(k);
    series.push({ day: k, label: `${k.slice(8)}/${k.slice(5, 7)}`, sales: Number(r?.sales ?? 0), tickets: r?.tickets ?? 0 });
  }

  // Top events
  const topRows = await db
    .select({
      id: events.id,
      title: events.title,
      sales: sql<string>`coalesce(sum(${ticketTypes.price}), 0)`,
      tickets: sql<number>`count(${tickets.id})::int`,
    })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .innerJoin(ticketTypes, eq(ticketTypes.id, tickets.ticketTypeId))
    .where(soldWhere)
    .groupBy(events.id, events.title)
    .orderBy(desc(sql`sum(${ticketTypes.price})`))
    .limit(5);

  // Upcoming events
  const upcoming = await db
    .select({
      id: events.id,
      slug: events.slug,
      title: events.title,
      venue: events.venue,
      status: events.status,
      startsAt: events.startsAt,
    })
    .from(events)
    .where(and(eq(events.organizerId, organizerId), gte(events.startsAt, new Date())))
    .orderBy(asc(events.startsAt))
    .limit(4);

  // Recent activity: one row per paid order per event
  const activityRows = await db
    .select({
      orderId: orders.id,
      eventTitle: events.title,
      qty: sql<number>`count(${tickets.id})::int`,
      at: sql<string>`max(${tickets.createdAt})`,
    })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .where(and(eq(events.organizerId, organizerId), inArray(orders.status, PAID_STATUSES)))
    .groupBy(orders.id, events.title)
    .orderBy(desc(sql`max(${tickets.createdAt})`))
    .limit(10);

  return {
    currency,
    currencies,
    from: iso(from),
    to: iso(to),
    totals: {
      sales: Number(totals?.sales ?? 0),
      ticketsSold: totals?.ticketsSold ?? 0,
      customers: totals?.customers ?? 0,
      events: eventCount?.n ?? 0,
    },
    series,
    topEvents: topRows.map((r) => ({ id: r.id, title: r.title, sales: Number(r.sales), tickets: r.tickets })),
    upcoming,
    activity: activityRows.map((r) => ({
      orderId: r.orderId,
      eventTitle: r.eventTitle,
      qty: r.qty,
      at: new Date(r.at),
    })),
  };
}
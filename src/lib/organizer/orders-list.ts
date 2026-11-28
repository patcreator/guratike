import { and, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, orders, ticketTypes, tickets } from "@/db/schema";
import { PAID_STATUSES } from "./analytics";

export const PER_PAGE_OPTIONS = [10, 20, 50] as const;

const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

export async function getOrdersPage(
  organizerId: number,
  opts: { q?: string; page?: number; perPage?: number },
) {
  const perPage = (PER_PAGE_OPTIONS as readonly number[]).includes(opts.perPage ?? 0) ? opts.perPage! : 10;
  const q = opts.q?.trim().slice(0, 100) ?? "";
  const like = `%${escapeLike(q)}%`;

  const where = and(
    eq(events.organizerId, organizerId),
    inArray(orders.status, PAID_STATUSES),
    ne(tickets.status, "void"),
    q
      ? or(
          ilike(orders.email, like),
          ilike(orders.phone, like),
          ilike(orders.ref, like),
          ilike(tickets.tierName, like),
          ilike(events.title, like),
        )
      : undefined,
  );

  // One row per (order, ticket tier, event)
  const sub = db
    .select({ orderId: orders.id, tier: tickets.tierName })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .where(where)
    .groupBy(orders.id, tickets.tierName, events.id)
    .as("g");

  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(sub);

  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Math.floor(opts.page ?? 1) || 1), pages);

  const rows = await db
    .select({
      orderId: orders.id,
      ref: orders.ref,
      type: orders.type,
      email: orders.email,
      phone: orders.phone,
      currency: orders.currency,
      createdAt: orders.createdAt,
      tier: tickets.tierName,
      eventTitle: events.title,
      price: sql<string>`coalesce(max(${ticketTypes.price}), 0)`,
      qty: sql<number>`count(${tickets.id})::int`,
    })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .leftJoin(ticketTypes, eq(ticketTypes.id, tickets.ticketTypeId))
    .where(where)
    .groupBy(orders.id, tickets.tierName, events.id)
    .orderBy(desc(orders.createdAt), desc(orders.id), tickets.tierName)
    .limit(perPage)
    .offset((page - 1) * perPage);

  return {
    q,
    total,
    pages,
    page,
    perPage,
    rows: rows.map((r) => ({ ...r, price: Number(r.price) })),
  };
}
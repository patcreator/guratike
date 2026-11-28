import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, orders, tickets } from "@/db/schema";
import { PAID_STATUSES } from "./analytics";

export const PER_PAGE_OPTIONS = [10, 20, 50] as const;
const EXPORT_LIMIT = 10_000;

const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

function build(organizerId: number, q: string) {
  // One row per paid order that has tickets for this organizer's events
  const o = db
    .selectDistinct({
      id: orders.id,
      email: orders.email,
      phone: orders.phone,
      createdAt: orders.createdAt,
    })
    .from(tickets)
    .innerJoin(events, eq(events.id, tickets.eventId))
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .where(
      and(
        eq(events.organizerId, organizerId),
        inArray(orders.status, PAID_STATUSES),
        ne(tickets.status, "void"),
      ),
    )
    .as("o");

  // Same person = same email, else same phone, else the order stands alone
  const key = sql`coalesce(nullif(lower(trim(${o.email})), ''), nullif(regexp_replace(${o.phone}, '\\s', '', 'g'), ''), ${o.id}::text)`;
  const emailExpr = sql`min(nullif(trim(${o.email}), ''))`;
  const phoneExpr = sql`max(nullif(regexp_replace(${o.phone}, '\\s', '', 'g'), ''))`;
  const joinedExpr = sql`min(${o.createdAt})`;
  const like = `%${escapeLike(q)}%`;

  const grouped = () =>
    db
      .select({
        email: sql<string | null>`${emailExpr}`.as("email"),
        phone: sql<string | null>`${phoneExpr}`.as("phone"),
        orders: sql<number>`count(*)::int`.as("orders"),
        joinedAt: sql<string>`${joinedExpr}`.as("joined_at"),
      })
      .from(o)
      .groupBy(key)
      .having(q ? sql`(${emailExpr} ilike ${like} or ${phoneExpr} ilike ${like})` : undefined);

  const order = [desc(sql`count(*)`), desc(joinedExpr), asc(key)] as const;
  return { grouped, order };
}

const mapRow = (r: { email: string | null; phone: string | null; orders: number; joinedAt: string }) => ({
  email: r.email,
  phone: r.phone,
  orders: r.orders,
  joinedAt: new Date(r.joinedAt),
});

export async function getCustomersPage(
  organizerId: number,
  opts: { q?: string; page?: number; perPage?: number },
) {
  const perPage = (PER_PAGE_OPTIONS as readonly number[]).includes(opts.perPage ?? 0) ? opts.perPage! : 10;
  const q = opts.q?.trim().slice(0, 100) ?? "";
  const { grouped, order } = build(organizerId, q);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(grouped().as("c"));

  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Math.floor(opts.page ?? 1) || 1), pages);

  const rows = await grouped()
    .orderBy(...order)
    .limit(perPage)
    .offset((page - 1) * perPage);

  return { q, total, pages, page, perPage, rows: rows.map(mapRow) };
}

export async function getCustomersForExport(organizerId: number, rawQ: string) {
  const q = rawQ.trim().slice(0, 100);
  const { grouped, order } = build(organizerId, q);
  const rows = await grouped()
    .orderBy(...order)
    .limit(EXPORT_LIMIT);
  return rows.map(mapRow);
}
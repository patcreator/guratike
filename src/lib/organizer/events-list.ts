import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, events } from "@/db/schema";

export const PAGE_SIZE = 10;

const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

export async function getEventsPage(organizerId: number, opts: { q?: string; page?: number }) {
  const q = opts.q?.trim().slice(0, 100) ?? "";
  const like = `%${escapeLike(q)}%`;

  const where = and(
    eq(events.organizerId, organizerId),
    q ? or(ilike(events.title, like), ilike(events.venue, like), ilike(events.ussdCode, like)) : undefined,
  );

  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(events).where(where);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(opts.page ?? 1) || 1), pages);

  const rows = await db
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      ussdCode: events.ussdCode,
      venue: events.venue,
      city: events.city,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      coverUrl: events.coverUrl,
      published: events.published,
      categoryName: categories.name,
    })
    .from(events)
    .leftJoin(categories, eq(categories.id, events.categoryId))
    .where(where)
    .orderBy(desc(events.startsAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return { q, total, pages, page, rows };
}
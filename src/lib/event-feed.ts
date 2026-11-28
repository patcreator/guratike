import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getCategories, getEvents } from "@/lib/queries";
import { dateKeyOf } from "@/lib/events/date-helpers";
import type { CategoryItem, EventItem } from "@/lib/events/types";

const FALLBACK_IMAGE = "/images/hero-stage.jpg";

/** Everything the home page needs, shaped for the client. Reuses the existing queries. */
export async function getHomeFeed(): Promise<{ events: EventItem[]; categories: CategoryItem[] }> {
  const [rows, cats, tiers] = await Promise.all([
    getEvents("upcoming"),
    getCategories(),
    db
      .select({
        eventId: s.ticketTypes.eventId,
        price: s.ticketTypes.price,
        total: s.ticketTypes.quantityTotal,
        sold: s.ticketTypes.quantitySold,
      })
      .from(s.ticketTypes)
      .where(eq(s.ticketTypes.published, true)),
  ]);

  // "From" price = cheapest tier that still has seats. If everything is sold out, fall back to the cheapest tier.
  const onSale = new Map<number, number>();
  const anyTier = new Map<number, number>();
  for (const t of tiers) {
    const price = Number(t.price);
    anyTier.set(t.eventId, Math.min(anyTier.get(t.eventId) ?? Infinity, price));
    if (t.sold < t.total) onSale.set(t.eventId, Math.min(onSale.get(t.eventId) ?? Infinity, price));
  }

  const events: EventItem[] = rows.map((e) => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    city: e.city,
    venue: e.venue,
    price: onSale.get(e.id) ?? anyTier.get(e.id) ?? null,
    organizer: e.organizerName ?? "Independent",
    organizerAvatar: e.organizerAvatar ?? null,
    image: e.coverUrl || FALLBACK_IMAGE,
    categorySlug: e.categorySlug ?? null,
    categoryName: e.categoryName ?? null,
    dateKey: dateKeyOf(e.startsAt),
    startsAt: e.startsAt.getTime(),
    featured: e.featured,
    tags: Array.isArray(e.tags) ? e.tags.filter((x): x is string => typeof x === "string") : [],
  }));

  const categories: CategoryItem[] = cats.map((c) => ({ slug: c.slug, name: c.name }));
  return { events, categories };
}
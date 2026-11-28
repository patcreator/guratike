import { and, asc, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getAllSettings } from "@/lib/settings";

export async function getSite() {
  const [all, socials] = await Promise.all([getAllSettings(), db.select().from(s.socialLinks).orderBy(asc(s.socialLinks.sortOrder))]);
  return {
    site: { ...all.site },
    theme: { ...all.theme },
    seo: { ...all.seo },
    payments: { ...all.payments },
    schedule: { ...all.newsletterSchedule },
    socials: socials.filter((x) => x.enabled),
  };
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

// Event columns plus the organizer and category fields every card needs.
const eventSelect = {
  ...getTableColumns(s.events),
  organizerName: s.organizers.name,
  organizerUsername: s.organizers.username,
  organizerAvatar: s.organizers.avatarUrl,
  categoryName: s.categories.name,
  categorySlug: s.categories.slug,
};

function eventsBase() {
  return db
    .select(eventSelect)
    .from(s.events)
    .leftJoin(s.organizers, eq(s.events.organizerId, s.organizers.id))
    .leftJoin(s.categories, eq(s.events.categoryId, s.categories.id));
}

export type EventFilters = {
  status?: "upcoming" | "past";
  categorySlug?: string;
  organizerId?: number;
  limit?: number;
};

export async function getEvents(filters: EventFilters | "upcoming" | "past" = {}) {
  const f: EventFilters = typeof filters === "string" ? { status: filters } : filters;
  const conds = [eq(s.events.published, true)];
  if (f.status) conds.push(eq(s.events.status, f.status));
  if (f.categorySlug) conds.push(eq(s.categories.slug, f.categorySlug));
  if (f.organizerId) conds.push(eq(s.events.organizerId, f.organizerId));

  const q = eventsBase()
    .where(and(...conds))
    .orderBy(asc(s.events.startsAt));
  return f.limit ? q.limit(f.limit) : q;
}

// Shown on the home page
export async function getFeaturedEvents(limit = 6) {
  return eventsBase()
    .where(and(eq(s.events.published, true), eq(s.events.featured, true), eq(s.events.status, "upcoming")))
    .orderBy(asc(s.events.featuredOrder), asc(s.events.startsAt))
    .limit(limit);
}

export async function getEventBySlug(slug: string) {
  const rows = await eventsBase().where(eq(s.events.slug, slug)).limit(1);
  const event = rows[0];
  if (!event) return null;
  const tiers = await db
    .select()
    .from(s.ticketTypes)
    .where(eq(s.ticketTypes.eventId, event.id))
    .orderBy(asc(s.ticketTypes.sortOrder));
  return { event, tiers };
}

export async function getEventByUssdCode(code: string) {
  const rows = await db.select().from(s.events).where(eq(s.events.ussdCode, code)).limit(1);
  return rows[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export async function getCategories() {
  const [cats, counts] = await Promise.all([
    db.select().from(s.categories).where(eq(s.categories.published, true)).orderBy(asc(s.categories.sortOrder), asc(s.categories.name)),
    db
      .select({ categoryId: s.events.categoryId, n: sql<number>`count(*)::int` })
      .from(s.events)
      .where(eq(s.events.published, true))
      .groupBy(s.events.categoryId),
  ]);
  const byId = new Map(counts.map((c) => [c.categoryId, c.n]));
  return cats.map((c) => ({ ...c, eventCount: byId.get(c.id) ?? 0 }));
}

/* ------------------------------------------------------------------ */
/* Organizers + follows                                                */
/* ------------------------------------------------------------------ */

export async function getOrganizers(limit = 60) {
  return db
    .select()
    .from(s.organizers)
    .where(eq(s.organizers.published, true))
    .orderBy(desc(s.organizers.followersCount), asc(s.organizers.name))
    .limit(limit);
}

export async function getOrganizerByUsername(username: string) {
  const rows = await db
    .select()
    .from(s.organizers)
    .where(and(eq(s.organizers.username, username), eq(s.organizers.published, true)))
    .limit(1);
  const organizer = rows[0];
  if (!organizer) return null;
  const events = await getEvents({ organizerId: organizer.id });
  return { organizer, events };
}

export async function isFollowing(userId: number, organizerId: number) {
  const rows = await db
    .select({ id: s.follows.id })
    .from(s.follows)
    .where(and(eq(s.follows.userId, userId), eq(s.follows.organizerId, organizerId)))
    .limit(1);
  return rows.length > 0;
}

// Follows or unfollows and keeps organizers.followersCount in sync. Returns the new state.
export async function toggleFollow(userId: number, organizerId: number) {
  return db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: s.follows.id })
      .from(s.follows)
      .where(and(eq(s.follows.userId, userId), eq(s.follows.organizerId, organizerId)))
      .limit(1);

    if (existing[0]) {
      await tx.delete(s.follows).where(eq(s.follows.id, existing[0].id));
      await tx
        .update(s.organizers)
        .set({ followersCount: sql`GREATEST(${s.organizers.followersCount} - 1, 0)` })
        .where(eq(s.organizers.id, organizerId));
      return { following: false };
    }

    await tx.insert(s.follows).values({ userId, organizerId });
    await tx
      .update(s.organizers)
      .set({ followersCount: sql`${s.organizers.followersCount} + 1` })
      .where(eq(s.organizers.id, organizerId));
    return { following: true };
  });
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

export async function getPosts(limit = 30) {
  return db.select().from(s.posts).where(eq(s.posts.published, true)).orderBy(desc(s.posts.publishedAt)).limit(limit);
}

export async function getPostBySlug(slug: string) {
  const rows = await db.select().from(s.posts).where(eq(s.posts.slug, slug)).limit(1);
  const post = rows[0];
  if (!post) return null;
  const all = await db.select().from(s.comments).where(eq(s.comments.postId, post.id));
  const comments = all
    .filter((c) => c.status === "approved")
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return { post, comments };
}

export async function getPage(slug: string) {
  const rows = await db.select().from(s.pages).where(eq(s.pages.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getMedia(source?: string) {
  const rows = await db.select().from(s.media).where(eq(s.media.published, true)).orderBy(desc(s.media.publishedAt));
  return source ? rows.filter((m) => m.source === source) : rows;
}

export async function getOrders() {
  return db.select().from(s.orders).orderBy(desc(s.orders.createdAt));
}
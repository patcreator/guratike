"use server";

import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, events, ticketTypeOptions, ticketTypes } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";
import {
  draftSchema,
  issuesToErrors,
  kigaliToDate,
  publishSchema,
  uid,
  type FormValues,
} from "@/lib/organizer/event-schema";
import { R2_BUCKET, R2_PUBLIC_URL, r2 } from "@/lib/r2";
import { rateLimit } from "@/lib/rate-limit";

export type CreateResult =
  | { ok: true; id: number; published: boolean }
  | { ok: false; errors: Record<string, string> };

const fail = (field: string, msg: string): CreateResult => ({ ok: false, errors: { [field]: msg } });

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function uniqueSlug(title: string) {
  const base = slugify(title) || "event";
  for (let i = 0; i < 6; i++) {
    const slug = i === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 7)}`;
    const [hit] = await db.select({ id: events.id }).from(events).where(eq(events.slug, slug)).limit(1);
    if (!hit) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

async function uniqueUssd() {
  for (let i = 0; i < 12; i++) {
    const code = String(10000 + Math.floor(Math.random() * 90000));
    const [hit] = await db.select({ id: events.id }).from(events).where(eq(events.ussdCode, code)).limit(1);
    if (!hit) return code;
  }
  return null; // column is nullable, so never block creating an event
}

/** The flyer must be in this user's R2 folder, be a JPG/PNG and be at most 5 MB. */
async function verifyCover(url: string, clerkUserId: string) {
  const prefix = `${R2_PUBLIC_URL}/events/${clerkUserId}/`;
  if (!url.startsWith(prefix)) return false;
  try {
    const head = await r2.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: url.slice(R2_PUBLIC_URL.length + 1) }));
    return (head.ContentLength ?? 0) <= 5 * 1024 * 1024 && ["image/jpeg", "image/png"].includes(head.ContentType ?? "");
  } catch {
    return false;
  }
}

export async function createEvent(input: unknown): Promise<CreateResult> {
  const { organizer, clerkUserId } = await requireOrganizer();
  if (!rateLimit(`create:${clerkUserId}`, 10, 60_000)) return fail("form", "err.rate");

  const publish = typeof input === "object" && input !== null && (input as { publish?: unknown }).publish === true;
  const parsed = publish ? publishSchema.safeParse(input) : draftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: issuesToErrors(parsed.error.issues) };
  const d = parsed.data;

  if (d.categoryId != null) {
    const [c] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.id, d.categoryId), eq(categories.published, true)))
      .limit(1);
    if (!c) return fail("categoryId", "err.required");
  }
  if (d.coverUrl && !(await verifyCover(d.coverUrl, clerkUserId))) return fail("coverUrl", "err.cover");

  const slug = await uniqueSlug(d.title);
  const ussdCode = await uniqueUssd();

  let eventId: number;
  try {
    const [created] = await db
      .insert(events)
      .values({
        title: d.title,
        slug,
        description: d.description || null,
        organizerId: organizer.id,
        categoryId: d.categoryId ?? null,
        ussdCode,
        venue: d.venue || "TBA",
        address: d.address || null,
        city: d.city || "Kigali",
        country: d.country || "Rwanda",
        latitude: d.latitude ?? null,
        longitude: d.longitude ?? null,
        startsAt: kigaliToDate(d.startsAt),
        endsAt: d.endsAt ? kigaliToDate(d.endsAt) : null,
        coverUrl: d.coverUrl || null,
        status: "upcoming",
        published: publish,
      })
      .returning({ id: events.id });
    eventId = created.id;
  } catch (e) {
    console.error(e);
    return fail("form", "err.generic");
  }

  const list = d.tickets ?? [];
  if (list.length) {
    try {
      const rows = await db
        .insert(ticketTypes)
        .values(
          list.map((t: any, i: number) => ({
            eventId,
            name: t.name,
            description: t.description || null,
            price: String(d.free ? 0 : t.price),
            currency: d.currency ?? "RWF",
            quantityTotal: t.quantity,
            sortOrder: i,
          })),
        )
        .returning({ id: ticketTypes.id });

      await db.insert(ticketTypeOptions).values(
        rows.map((r, i) => ({
          ticketTypeId: r.id,
          kind: list[i].kind,
          expiresAt: list[i].expiresAt ? new Date(`${list[i].expiresAt}T23:59:59+02:00`) : null,
          groupSize: list[i].groupSize,
        })),
      );
    } catch (e) {
      console.error(e);
      await db.delete(events).where(eq(events.id, eventId)); // cascades to ticket types
      return fail("form", "err.generic");
    }
  }

  return { ok: true, id: eventId, published: publish };
}

export async function loadTemplate(
  id: number,
): Promise<{ ok: true; values: Omit<FormValues, "startsAt" | "endsAt"> } | { ok: false }> {
  const { organizer } = await requireOrganizer();
  const [e] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, id), eq(events.organizerId, organizer.id)))
    .limit(1);
  if (!e) return { ok: false };

  const rows = await db
    .select({ t: ticketTypes, o: ticketTypeOptions })
    .from(ticketTypes)
    .leftJoin(ticketTypeOptions, eq(ticketTypeOptions.ticketTypeId, ticketTypes.id))
    .where(eq(ticketTypes.eventId, e.id))
    .orderBy(asc(ticketTypes.sortOrder));

  return {
    ok: true,
    values: {
      title: e.title,
      description: e.description ?? "",
      categoryId: e.categoryId,
      coverUrl: e.coverUrl ?? "",
      location: {
        venue: e.venue,
        address: e.address ?? "",
        city: e.city,
        country: e.country,
        latitude: e.latitude,
        longitude: e.longitude,
      },
      free: rows.length > 0 && rows.every((r) => Number(r.t.price) === 0),
      currency: rows[0]?.t.currency === "USD" ? "USD" : "RWF",
      tickets: rows.map(({ t, o }) => ({
        key: uid(),
        name: t.name,
        description: t.description ?? "",
        price: String(Number(t.price)),
        quantity: String(t.quantityTotal),
        kind: o?.kind === "consumable" ? "consumable" : "non_consumable",
        expiresAt: o?.expiresAt ? o.expiresAt.toISOString().slice(0, 10) : "",
        groupSize: o?.groupSize ? String(o.groupSize) : "",
      })),
    },
  };
}
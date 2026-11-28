"use server";

import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";

import { db } from "@/db";
import { events } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";

type UpdateEventInput = {
  title: string;
  description: string;
  tagline: string;
  venue: string;
  address: string;
  city: string;
  country: string;
  startsAt: string;
  endsAt: string;
  coverUrl: string;
  published: boolean;
};

export async function updateEvent(
  slug: string,
  input: UpdateEventInput,
) {
  try {
    const { organizer } = await requireOrganizer();

    const title = input.title.trim();
    const venue = input.venue.trim();

    if (!title || !venue) {
      return {
        ok: false,
        error: "Event title and venue are required.",
      };
    }

    if (title.length > 190 || venue.length > 190) {
      return {
        ok: false,
        error: "Title or venue is too long.",
      };
    }

    const startsAt = new Date(input.startsAt);
    const endsAt = input.endsAt
      ? new Date(input.endsAt)
      : null;

    if (Number.isNaN(startsAt.getTime())) {
      return {
        ok: false,
        error: "Invalid event start date.",
      };
    }

    if (
      endsAt &&
      (Number.isNaN(endsAt.getTime()) || endsAt <= startsAt)
    ) {
      return {
        ok: false,
        error: "End date must be later than start date.",
      };
    }

    const [existing] = await db
      .select({
        id: events.id,
        slug: events.slug,
      })
      .from(events)
      .where(
        and(
          eq(events.slug, slug),
          eq(events.organizerId, organizer.id),
        ),
      )
      .limit(1);

    if (!existing) {
      return {
        ok: false,
        error: "Event not found or access denied.",
      };
    }

    await db
      .update(events)
      .set({
        title,
        description: input.description || null,
        tagline: input.tagline || null,
        venue,
        address: input.address || null,
        city: input.city || "Kigali",
        country: input.country || "Rwanda",
        startsAt,
        endsAt,
        coverUrl: input.coverUrl || null,
        published: input.published,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(events.id, existing.id),
          eq(events.organizerId, organizer.id),
        ),
      );

    revalidatePath("/organizer/events");
    revalidatePath(`/organizer/events/${slug}`);

    return { ok: true };
  } catch (error) {
    console.error("updateEvent:", error);

    return {
      ok: false,
      error: "Unable to update event. Please try again.",
    };
  }
}
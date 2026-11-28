
import "server-only";

import { eq, and, desc } from "drizzle-orm";

import { db } from "@/db";
import { events } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";

export async function getMyEvents() {
  const { organizer } = await requireOrganizer();

  return db
    .select()
    .from(events)
    .where(eq(events.organizerId, organizer.id))
    .orderBy(desc(events.createdAt));
}

export async function getMyEvent(eventId: number) {
  const { organizer } = await requireOrganizer();

  const [event] = await db
    .select()
    .from(events)
    .where(
      and(
        eq(events.id, eventId),
        eq(events.organizerId, organizer.id)
      )
    )
    .limit(1);

  return event ?? null;
}

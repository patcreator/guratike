import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, events } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";
import { getT } from "@/lib/i18n/server";
import { EventForm } from "./_components/event-form";

export default async function CreateEventPage() {
  const { t } = await getT();
  const { organizer } = await requireOrganizer();

  const [cats, templates] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .where(eq(categories.published, true))
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db
      .select({ id: events.id, title: events.title })
      .from(events)
      .where(eq(events.organizerId, organizer.id))
      .orderBy(desc(events.createdAt))
      .limit(50),
  ]);

  // Defaults are computed here (Kigali wall-clock time) so server and browser render the same value
  const kigali = new Date(Date.now() + 2 * 3600_000);
  const tomorrow = new Date(kigali.getTime() + 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">{t("ev.title")}</h1>
      <EventForm categories={cats} templates={templates} defaultStart={`${tomorrow}T18:00`} defaultEnd={`${tomorrow}T23:00`} />
    </div>
  );
}
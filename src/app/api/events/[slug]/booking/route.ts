import { NextResponse } from "next/server";
import { getEventBySlug } from "@/lib/queries";
import { EVENT_CLOSED_MESSAGE, isEventClosed } from "@/lib/events/guard";

export const dynamic = "force-dynamic";

/** Event + ticket tiers for the home-page modal (same data the event page uses). */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const data = await getEventBySlug(slug).catch(() => null);
  if (!data) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  // Closed events never expose ticket tiers
  if (isEventClosed(data.event)) {
    return NextResponse.json(
      { error: EVENT_CLOSED_MESSAGE },
      { status: 410, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { event: data.event, tiers: data.tiers },
    { headers: { "Cache-Control": "no-store" } },
  );
}
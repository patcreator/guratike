import type { Metadata } from "next";
import { getHomeFeed } from "@/lib/event-feed";
import { normaliseLang } from "@/lib/i18n";
import EventsView from "@/lib/events/EventsView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events",
  description: "Browse upcoming events across Rwanda.",
};

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const lang = normaliseLang(one(sp.lang) || undefined);

  const feed = await getHomeFeed().catch(() => ({ events: [], categories: [] }));

  return (
    <EventsView
      events={feed.events}
      lang={lang}
      initial={{
        q: one(sp.q),
        category: one(sp.category),
        city: one(sp.city),
        when: one(sp.when),
        sort: one(sp.sort),
      }}
    />
  );
}
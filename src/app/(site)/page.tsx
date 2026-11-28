import { HomeView } from "./HomeView";
import { getHomeFeed } from "@/lib/event-feed";
import { normaliseLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const lang = normaliseLang(typeof params.lang === "string" ? params.lang : undefined);

  const feed = await getHomeFeed().catch((err) => {
    console.error("[home] failed to load events", err);
    return { events: [], categories: [] };
  });

  return <HomeView events={feed.events} categories={feed.categories} lang={lang} />;
}
import { CalendarDays, Ticket, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { compact, dateBlock, formatEventDate, timeAgo } from "@/lib/format";
import type { Key } from "@/lib/i18n/dictionaries";
import { getT } from "@/lib/i18n/server";
import { getAnalytics } from "@/lib/organizer/analytics";
import { AnalyticsFilters } from "./_components/analytics-filters";
import { NAV } from "./_components/nav";
import { SalesChart } from "./_components/sales-chart";
import { TopEventsChart } from "./_components/top-events-chart";


const card = "rounded-2xl border border-line bg-surface";
const DAY = 86_400_000;
const KNOWN_STATUS = ["upcoming", "live", "ended", "cancelled", "draft"];

function StatCard({
  label,
  value,
  caption,
  icon,
}: {
  label: string;
  value: string;
  caption?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent-soft text-accent">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      {caption && <p className="mt-1 text-xs text-muted">{caption}</p>}
    </div>
  );
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ currency?: string; from?: string; to?: string }>;
}) {
  const { t, locale } = await getT();
  const { organizer } = await requireOrganizer();
  const data = await getAnalytics(organizer.id, await searchParams);

  const now = Date.now();
  const groups: { key: Key; items: typeof data.activity }[] = [
    { key: "analytics.today", items: [] },
    { key: "analytics.last7days", items: [] },
    { key: "analytics.earlier", items: [] },
  ];
  for (const a of data.activity) {
    const age = now - a.at.getTime();
    groups[age < DAY ? 0 : age < 7 * DAY ? 1 : 2].items.push(a);
  }

  const quick = ["/organizer/events/create", "/organizer/orders", "/organizer/customers", "/organizer/transactions"].map(
    (h) => NAV.find((n) => n.href === h)!,
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t("analytics.title")}</h1>
          <p className="text-sm text-muted">{t("analytics.subtitle")}</p>
        </div>
        <AnalyticsFilters currency={data.currency} currencies={data.currencies} from={data.from} to={data.to} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("analytics.totalSales")}
          value={compact(data.totals.sales)}
          caption={data.currency}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label={t("analytics.totalCustomers")}
          value={String(data.totals.customers)}
          icon={<Users className="size-4" />}
        />
        <StatCard
          label={t("analytics.totalEvents")}
          value={String(data.totals.events)}
          icon={<CalendarDays className="size-4" />}
        />
        <StatCard
          label={t("analytics.ticketsSold")}
          value={String(data.totals.ticketsSold)}
          icon={<Ticket className="size-4" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className={`${card} xl:col-span-2`}>
          <h2 className="border-b border-line px-5 py-4 font-semibold">{t("analytics.sales")}</h2>
          <div className="p-4">
            {data.totals.sales === 0 ? (
              <p className="py-24 text-center text-sm text-muted">{t("analytics.noSales")}</p>
            ) : (
              <SalesChart data={data.series} currency={data.currency} />
            )}
          </div>
        </section>

        <section className={card}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold">{t("analytics.topEvents")}</h2>
            <Link href="/organizer/events" className="text-sm text-accent">
              {t("common.viewAll")}
            </Link>
          </div>
          <div className="p-5">
            {data.topEvents.length ? (
              <TopEventsChart data={data.topEvents} />
            ) : (
              <p className="py-8 text-center text-sm text-muted">{t("analytics.noSalesYet")}</p>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className={card}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold">{t("analytics.upcoming")}</h2>
            <Link href="/organizer/events" className="text-sm text-accent">
              {t("common.viewAll")}
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {data.upcoming.length === 0 && <li className="p-5 text-sm text-muted">{t("analytics.noUpcoming")}</li>}
            {data.upcoming.map((e) => {
              const b = dateBlock(e.startsAt, locale);
              return (
                <li key={e.id}>
                  <Link href={`/organizer/events/${e.slug}`} className="flex items-center gap-3 p-4 hover:bg-surface-2">
                    <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-surface-2 leading-none">
                      <span className="text-lg font-semibold">{b.day}</span>
                      <span className="mt-0.5 text-[10px] font-medium text-muted">{b.month}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{e.title}</p>
                      <p className="truncate text-xs text-muted">
                        {e.venue} · {formatEventDate(e.startsAt, locale)}
                      </p>
                    </div>
                    {KNOWN_STATUS.includes(e.status) && (
                      <span className="shrink-0 rounded-md bg-accent-soft px-2 py-0.5 text-xs text-accent">
                        {t(`status.${e.status}` as Key)}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={card}>
          <h2 className="border-b border-line px-5 py-4 font-semibold">{t("analytics.recent")}</h2>
          {data.activity.length === 0 && <p className="p-5 text-sm text-muted">{t("analytics.nothingYet")}</p>}
          {groups.map(
            (g) =>
              g.items.length > 0 && (
                <div key={g.key}>
                  <p className="bg-surface-2 px-5 py-2 text-xs font-medium text-muted">{t(g.key)}</p>
                  <ul className="divide-y divide-line">
                    {g.items.map((a) => (
                      <li key={`${a.orderId}-${a.eventTitle}`} className="flex items-start gap-3 px-5 py-3">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                          <Ticket className="size-4" />
                        </span>
                        <div className="min-w-0 text-sm">
                          <p>
                            {t(a.qty > 1 ? "analytics.ticketMany" : "analytics.ticketOne", {
                              n: a.qty,
                              event: a.eventTitle,
                            })}
                          </p>
                          <p className="text-xs text-muted">{timeAgo(a.at, locale)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
          )}
        </section>

        <section className={card}>
          <h2 className="border-b border-line px-5 py-4 font-semibold">{t("analytics.quickActions")}</h2>
          <div className="grid grid-cols-2 gap-3 p-5">
            {quick.map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.href}
                  href={q.href}
                  className="flex flex-col items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-4 text-center text-sm hover:border-accent"
                >
                  <Icon className="size-5 text-accent" />
                  {t(q.label)}
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
import { ChevronLeft, ChevronRight, Eye, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { cn } from "@/lib/cn";
import { INTL } from "@/lib/i18n/config";
import { getT } from "@/lib/i18n/server";
import { getEventsPage } from "@/lib/organizer/events-list";
import { CopyCode } from "./_components/copy-code";
import { LinkMenu } from "./_components/link-menu";
import { RefreshButton } from "./_components/refresh-button";

const card = "rounded-2xl border border-line bg-surface";

function href(q: string, page: number) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return `/organizer/events${s ? `?${s}` : ""}`;
}

function windowPages(page: number, pages: number) {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const out: number[] = [];
  for (let i = start; i <= end; i++) out.push(i);
  return out;
}

function PageBtn({
  href,
  active,
  disabled,
  label,
  children,
}: {
  href: string;
  active?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const cls = cn(
    "flex size-9 items-center justify-center rounded-lg border text-sm",
    active ? "border-accent text-accent" : "border-line text-muted hover:text-fg",
    disabled && "pointer-events-none opacity-40",
  );
  return disabled ? (
    <span className={cls} aria-hidden>
      {children}
    </span>
  ) : (
    <Link href={href} aria-label={label} aria-current={active ? "page" : undefined} className={cls}>
      {children}
    </Link>
  );
}

function Avatar({ src, name }: { src: string | null; name: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="size-8 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { t, locale } = await getT();
  const { organizer } = await requireOrganizer();
  const sp = await searchParams;

  const { q, total, pages, page, rows } = await getEventsPage(organizer.id, {
    q: typeof sp.q === "string" ? sp.q : undefined,
    page: Number(sp.page),
  });

  const now = Date.now();
  const day = (d: Date) =>
    new Intl.DateTimeFormat(INTL[locale], {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Kigali",
    }).format(d);

  return (
    <div className="space-y-4">
      <div className={`${card} flex items-center justify-between gap-3 p-4`}>
        <h1 className="text-xl font-semibold">
          {t("evl.title")} ({total})
        </h1>
        <div className="flex items-center gap-2">
          <RefreshButton />
          <Link
            href="/organizer/events/create"
            aria-label={t("evl.add")}
            title={t("evl.add")}
            className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-fg shadow-md shadow-accent/30 hover:opacity-90"
          >
            <Plus className="size-5" />
          </Link>
        </div>
      </div>

      {/* The top bar has a search box from lg up; this one is for small screens */}
      <form action="/organizer/events" className="relative lg:hidden">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          name="q"
          defaultValue={q}
          placeholder={t("evl.search")}
          className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-sm outline-none placeholder:text-muted focus:border-accent"
        />
      </form>

      {q && (
        <Link
          href="/organizer/events"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm hover:border-accent"
        >
          “{q}” <X className="size-3.5" />
          <span className="sr-only">{t("evl.clear")}</span>
        </Link>
      )}

      {total === 0 ? (
        <div className={`${card} p-10 text-center`}>
          <p className="text-muted">{q ? t("evl.noResults", { q }) : t("evl.empty")}</p>
          {!q && (
            <Link
              href="/organizer/events/create"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:opacity-90"
            >
              <Plus className="size-4" /> {t("evl.emptyCta")}
            </Link>
          )}
        </div>
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[960px] text-sm">
            <thead>
              <tr className="bg-surface-2 text-left text-muted">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">{t("evl.event")}</th>
                <th className="px-4 py-3 font-medium">{t("evl.organizer")}</th>
                <th className="px-4 py-3 font-medium">{t("evl.type")}</th>
                <th className="px-4 py-3 font-medium">{t("evl.location")}</th>
                <th className="px-4 py-3 font-medium">{t("evl.date")}</th>
                <th className="sticky right-0 z-10 border-l border-line bg-surface-2 px-4 py-3 font-medium">
                  {t("evl.actions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => {
                const end = (e.endsAt ?? e.startsAt).getTime();
                const state = now > end ? "ended" : now >= e.startsAt.getTime() ? "live" : "upcoming";
                return (
                  <tr key={e.id} className="group border-t border-line hover:bg-surface-2">
                    <td className="whitespace-nowrap px-4 py-3 align-middle">
                      {e.ussdCode ? (
                        <>
                          {e.ussdCode}
                          <CopyCode code={e.ussdCode} />
                        </>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>

                    <td className="px-4 py-3 align-middle">
                      <Link href={`/organizer/events/${e.slug}`} className="flex max-w-xs items-center gap-3">
                        {e.coverUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={e.coverUrl} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                        ) : (
                          <span className="size-10 shrink-0 rounded-full bg-surface-2" />
                        )}
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{e.title}</span>
                          {!e.published && (
                            <span className="mt-0.5 inline-block rounded-md bg-accent-soft px-1.5 py-0.5 text-[11px] text-accent">
                              {t("evl.draft")}
                            </span>
                          )}
                        </span>
                      </Link>
                    </td>

                    <td className="px-4 py-3 align-middle">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <Avatar src={organizer.avatarUrl} name={organizer.name} />@{organizer.username}
                      </span>
                    </td>

                    <td className="px-4 py-3 align-middle">
                      {e.categoryName ? (
                        <span className="rounded-md border border-line px-2 py-0.5 text-xs">{e.categoryName}</span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>

                    <td className="px-4 py-3 align-middle">
                      <span className="block max-w-[14rem] truncate">{e.venue}</span>
                      <span className="block text-xs text-muted">{e.city}</span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-middle">
                      {state === "ended" && <span className="text-muted">{t("evl.ended", { date: day(e.endsAt ?? e.startsAt) })}</span>}
                      {state === "live" && (
                        <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                          {t("evl.live")}
                        </span>
                      )}
                      {state === "upcoming" && <span>{day(e.startsAt)}</span>}
                    </td>

                    <td className="sticky right-0 z-10 border-l border-line bg-surface px-4 py-3 align-middle group-hover:bg-surface-2">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/organizer/events/${e.slug}`}
                          aria-label={t("evl.view")}
                          title={t("evl.view")}
                          className="flex size-9 items-center justify-center rounded-xl border border-line text-muted hover:text-fg"
                        >
                          <Eye className="size-4" />
                        </Link>
                        <LinkMenu slug={e.slug} disabled={!e.published} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-end gap-1.5">
          <PageBtn href={href(q, page - 1)} disabled={page <= 1} label={t("evl.prev")}>
            <ChevronLeft className="size-4" />
          </PageBtn>
          {windowPages(page, pages).map((n) => (
            <PageBtn key={n} href={href(q, n)} active={n === page} label={String(n)}>
              {n}
            </PageBtn>
          ))}
          <PageBtn href={href(q, page + 1)} disabled={page >= pages} label={t("evl.next")}>
            <ChevronRight className="size-4" />
          </PageBtn>
        </nav>
      )}
    </div>
  );
}
import { Download, Search, X } from "lucide-react";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { cn } from "@/lib/cn";
import { INTL, type Locale } from "@/lib/i18n/config";
import { getT } from "@/lib/i18n/server";
import { PER_PAGE_OPTIONS, getCustomersPage } from "@/lib/organizer/customers-list";
import { Pager } from "../_components/pager";
import { PerPageSelect } from "../_components/per-page-select";

const card = "rounded-2xl border border-line bg-surface";
const TZ = "Africa/Kigali";

function href(q: string, page: number, per: number) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (per !== 10) p.set("per", String(per));
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return `/organizer/customers${s ? `?${s}` : ""}`;
}

function ordinal(n: number) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10]}`;
}

function formatJoined(d: Date, locale: Locale) {
  const day = Number(new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: TZ }).format(d));
  const month = new Intl.DateTimeFormat(INTL[locale], { month: "short", timeZone: TZ }).format(d);
  const year = new Intl.DateTimeFormat("en-GB", { year: "2-digit", timeZone: TZ }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: TZ,
  }).format(d);
  return `${locale === "en" ? ordinal(day) : day} ${month} ${year} - ${time}`;
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; per?: string }>;
}) {
  const { t, locale } = await getT();
  const { organizer } = await requireOrganizer();
  const sp = await searchParams;

  const { q, total, pages, page, perPage, rows } = await getCustomersPage(organizer.id, {
    q: typeof sp.q === "string" ? sp.q : undefined,
    page: Number(sp.page),
    perPage: Number(sp.per),
  });

  return (
    <div className="space-y-4">
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <h1 className="text-xl font-semibold">
          {t("cus.title")} ({total})
        </h1>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <form action="/organizer/customers" className="relative flex-1 sm:w-72 sm:flex-none">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder={t("cus.search")}
              className="w-full rounded-xl border border-line bg-surface-2 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted focus:border-accent"
            />
            {perPage !== 10 && <input type="hidden" name="per" value={perPage} />}
          </form>
          {/* Plain <a>: it's a file download, not a page navigation */}
          <a
            href={`/api/organizer/customers/export${q ? `?q=${encodeURIComponent(q)}` : ""}`}
            aria-label={t("cus.export")}
            title={t("cus.export")}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl border border-line text-muted hover:text-fg",
              total === 0 && "pointer-events-none opacity-40",
            )}
          >
            <Download className="size-4" />
          </a>
        </div>
      </div>

      {q && (
        <Link
          href={href("", 1, perPage)}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm hover:border-accent"
        >
          “{q}” <X className="size-3.5" />
          <span className="sr-only">{t("evl.clear")}</span>
        </Link>
      )}

      {total === 0 ? (
        <div className={`${card} p-10 text-center text-muted`}>
          {q ? t("cus.noResults", { q }) : t("cus.empty")}
        </div>
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="bg-surface-2 text-left text-muted">
                <th className="px-4 py-3 font-medium">{t("cus.email")}</th>
                <th className="px-4 py-3 font-medium">{t("cus.phone")}</th>
                <th className="px-4 py-3 font-medium">{t("cus.orders")}</th>
                <th className="px-4 py-3 font-medium">{t("cus.joined")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${page}-${i}`} className="border-t border-line hover:bg-surface-2">
                  <td className="px-4 py-3 align-middle">
                    {r.email ?? <span className="italic text-muted">{t("cus.noEmail")}</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 align-middle">
                    {r.phone ?? <span className="italic text-muted">{t("cus.noPhone")}</span>}
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <span
                      className={cn(
                        "inline-block min-w-7 rounded-md border px-2 py-0.5 text-center text-xs font-medium",
                        r.orders >= 20
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                          : "border-line bg-surface-2",
                      )}
                    >
                      {r.orders}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 align-middle">{formatJoined(r.joinedAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Pager page={page} pages={pages} hrefFor={(n) => href(q, n, perPage)} />
          <PerPageSelect path="/organizer/customers" value={perPage} options={PER_PAGE_OPTIONS} q={q} />
        </div>
      )}
    </div>
  );
}
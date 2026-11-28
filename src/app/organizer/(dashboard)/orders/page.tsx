import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { cn } from "@/lib/cn";
import { INTL, type Locale } from "@/lib/i18n/config";
import { getT } from "@/lib/i18n/server";
import { PER_PAGE_OPTIONS, getOrdersPage } from "@/lib/organizer/orders-list";
import { PerPage } from "./_components/per-page";

const card = "rounded-2xl border border-line bg-surface";
const TZ = "Africa/Kigali";

function href(q: string, page: number, per: number) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (per !== 10) p.set("per", String(per));
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return `/organizer/orders${s ? `?${s}` : ""}`;
}

function pageItems(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", pages];
  if (page >= pages - 3) return [1, "gap", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap", page - 1, page, page + 1, "gap", pages];
}

function ordinal(n: number) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10]}`;
}

function formatOrdered(d: Date, locale: Locale) {
  const day = Number(new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: TZ }).format(d));
  const month = new Intl.DateTimeFormat(INTL[locale], { month: "short", timeZone: TZ }).format(d);
  const year = new Intl.DateTimeFormat("en-GB", { year: "2-digit", timeZone: TZ }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ }).format(d);
  return `${locale === "en" ? ordinal(day) : day} ${month} ${year} - ${time}`;
}

function maskPhone(p: string | null) {
  if (!p) return "-";
  const s = p.replace(/\s/g, "");
  return s.length <= 8 ? `${s.slice(0, 2)}****` : `${s.slice(0, 5)}****${s.slice(-3)}`;
}

function PageBtn({
  to,
  active,
  disabled,
  label,
  children,
}: {
  to: string;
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
    <Link href={to} aria-label={label} aria-current={active ? "page" : undefined} className={cls}>
      {children}
    </Link>
  );
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; per?: string }>;
}) {
  const { t, locale } = await getT();
  const { organizer } = await requireOrganizer();
  const sp = await searchParams;

  const { q, total, pages, page, perPage, rows } = await getOrdersPage(organizer.id, {
    q: typeof sp.q === "string" ? sp.q : undefined,
    page: Number(sp.page),
    perPage: Number(sp.per),
  });

  return (
    <div className="space-y-4">
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <h1 className="text-xl font-semibold">
          {t("ord.title")} ({total})
        </h1>
        <form action="/organizer/orders" className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            name="q"
            defaultValue={q}
            placeholder={t("ord.search")}
            className="w-full rounded-xl border border-line bg-surface-2 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted focus:border-accent"
          />
          {perPage !== 10 && <input type="hidden" name="per" value={perPage} />}
        </form>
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
          {q ? t("ord.noResults", { q }) : t("ord.empty")}
        </div>
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="bg-surface-2 text-left text-muted">
                <th className="px-4 py-3 font-medium">{t("ord.type")}</th>
                <th className="px-4 py-3 font-medium">{t("ord.product")}</th>
                <th className="px-4 py-3 font-medium">{t("ord.price")}</th>
                <th className="px-4 py-3 font-medium">{t("ord.quantity")}</th>
                <th className="px-4 py-3 font-medium">{t("ord.email")}</th>
                <th className="px-4 py-3 font-medium">{t("ord.phone")}</th>
                <th className="px-4 py-3 font-medium">{t("ord.ordered")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.orderId}-${r.tier}`} className="border-t border-line hover:bg-surface-2">
                  <td className="px-4 py-3 align-middle">
                    <span className="rounded-md border border-accent/40 bg-accent-soft px-2 py-0.5 text-xs font-medium uppercase text-accent">
                      {r.type === "ticket" ? t("ord.typeEvent") : r.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <span className="block">{r.tier}</span>
                    <span className="block max-w-[16rem] truncate text-xs text-muted">{r.eventTitle}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 align-middle">
                    {r.price.toLocaleString()} <span className="text-xs text-muted">{r.currency}</span>
                  </td>
                  <td className="px-4 py-3 align-middle">{r.qty}</td>
                  <td className="px-4 py-3 align-middle">{r.email || "-"}</td>
                  <td className="whitespace-nowrap px-4 py-3 align-middle">{maskPhone(r.phone)}</td>
                  <td className="whitespace-nowrap px-4 py-3 align-middle">{formatOrdered(r.createdAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          {pages > 1 && (
            <nav className="flex items-center gap-1.5">
              <PageBtn to={href(q, page - 1, perPage)} disabled={page <= 1} label={t("evl.prev")}>
                <ChevronLeft className="size-4" />
              </PageBtn>
              {pageItems(page, pages).map((n, i) =>
                n === "gap" ? (
                  <span key={`g${i}`} className="px-1 text-muted">
                    •••
                  </span>
                ) : (
                  <PageBtn key={n} to={href(q, n, perPage)} active={n === page} label={String(n)}>
                    {n}
                  </PageBtn>
                ),
              )}
              <PageBtn to={href(q, page + 1, perPage)} disabled={page >= pages} label={t("evl.next")}>
                <ChevronRight className="size-4" />
              </PageBtn>
            </nav>
          )}
          <PerPage value={perPage} options={PER_PAGE_OPTIONS} q={q} />
        </div>
      )}
    </div>
  );
}
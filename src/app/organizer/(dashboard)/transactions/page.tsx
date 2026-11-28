import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { cn } from "@/lib/cn";
import { INTL } from "@/lib/i18n/config";
import { dictionaries, type Key } from "@/lib/i18n/dictionaries";
import { getT } from "@/lib/i18n/server";
import type { Vars } from "@/lib/i18n/translate";
import { maskEmail, maskPhone } from "@/lib/mask";
import { methodMeta } from "@/lib/payment-methods";
import {
  DEFAULT_PER_PAGE,
  PER_PAGE_OPTIONS,
  STATUSES,
  getTransactionsPage,
  parseList,
  txStatus,
  type TxSort,
  type TxStatus,
} from "@/lib/organizer/transactions-list";
import { Pager } from "../_components/pager";
import { PerPageSelect } from "../_components/per-page-select";
import { RefreshButton } from "../events/_components/refresh-button";
import { ColumnFilter } from "./_components/column-filter";
import { MethodBadge } from "./_components/method-badge";

const card = "rounded-2xl border border-line bg-surface";
const PATH = "/organizer/transactions";
const TZ = "Africa/Kigali";

const TYPE_CLASS: Record<string, string> = {
  ticket: "border-emerald-500/40 bg-emerald-500/10 text-emerald-500",
  withdraw: "border-orange-500/40 bg-orange-500/10 text-orange-500",
};
const TYPE_DEFAULT = "border-line bg-surface-2 text-fg";
const STATUS_CLASS: Record<TxStatus, string> = {
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-500",
  pending: "border-amber-500/40 bg-amber-500/10 text-amber-500",
  failed: "border-red-500/40 bg-red-500/10 text-red-500",
};

const str = (v: unknown) => (typeof v === "string" ? v : undefined);

function ago(d: Date, t: (k: Key, v?: Vars) => string) {
  const s = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (s < 60) return t("trx.ago.now");
  const m = Math.floor(s / 60);
  if (m < 60) return t("trx.ago.m", { n: m });
  const h = Math.floor(m / 60);
  if (h < 24) return t("trx.ago.h", { n: h });
  const days = Math.floor(h / 24);
  if (days < 30) return t("trx.ago.d", { n: days });
  const mo = Math.floor(days / 30);
  if (mo < 24) return mo === 1 ? t("trx.ago.mo1") : t("trx.ago.mo", { n: mo });
  return t("trx.ago.y", { n: Math.floor(mo / 12) });
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t, locale } = await getT();
  const { organizer } = await requireOrganizer();
  const sp = await searchParams;

  const typeSel = parseList(str(sp.type));
  const methodSel = parseList(str(sp.method));

  const data = await getTransactionsPage(organizer.id, {
    types: typeSel,
    methods: methodSel,
    status: str(sp.status),
    sort: str(sp.sort),
    dir: str(sp.dir),
    page: Number(str(sp.page)),
    perPage: Number(str(sp.per)),
  });
  const { total, pages, page, perPage, status, sort, dir, rows } = data;

  // Current query state (page is handled separately)
  const base: Record<string, string | undefined> = {
    type: typeSel.join(",") || undefined,
    method: methodSel.join(",") || undefined,
    status,
    sort,
    dir,
    per: perPage !== DEFAULT_PER_PAGE ? String(perPage) : undefined,
  };
  const href = (over: Record<string, string | undefined> = {}, pg = 1) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...base, ...over })) if (v) p.set(k, v);
    if (pg > 1) p.set("page", String(pg));
    const s = p.toString();
    return `${PATH}${s ? `?${s}` : ""}`;
  };
  const qs = (...exclude: string[]) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(base)) if (v && !exclude.includes(k)) p.set(k, v);
    return p.toString();
  };
  const extra = Object.fromEntries(
    Object.entries(base).filter(([k, v]) => v && k !== "per"),
  ) as Record<string, string>;
  const filtersActive = typeSel.length > 0 || methodSel.length > 0 || !!status;

  const typeLabel = (v: string) => {
    const k = `trx.type.${v}`;
    return k in dictionaries.en ? t(k as Key) : v;
  };
  const typeOpts = data.typeOptions.map((v) => ({ value: v, label: typeLabel(v) }));
  const methodOpts = data.methodOptions.map((v) => ({ value: v, label: methodMeta(v).label }));
  const statusOpts = STATUSES.map((s) => ({ value: s, label: t(`trx.status.${s}` as Key) }));

  const sortLink = (col: TxSort, colLabel: string) => {
    const next =
      sort !== col
        ? { sort: col, dir: "asc" }
        : dir === "asc"
          ? { sort: col, dir: "desc" }
          : { sort: undefined, dir: undefined };
    const Icon = sort !== col ? ChevronsUpDown : dir === "asc" ? ChevronUp : ChevronDown;
    return (
      <Link
        href={href(next)}
        aria-label={t("trx.sortBy", { col: colLabel })}
        title={t("trx.sortBy", { col: colLabel })}
        className={cn(
          "flex size-6 items-center justify-center rounded",
          sort === col ? "text-accent" : "text-muted hover:text-fg",
        )}
      >
        <Icon className="size-4" />
      </Link>
    );
  };
  const ariaSort = (col: TxSort) =>
    sort === col ? (dir === "asc" ? ("ascending" as const) : ("descending" as const)) : undefined;

  const fullDate = (d: Date) =>
    new Intl.DateTimeFormat(INTL[locale], { dateStyle: "medium", timeStyle: "short", timeZone: TZ }).format(d);

  return (
    <div className="space-y-4">
      <div className={`${card} flex items-center justify-between gap-3 p-4`}>
        <h1 className="text-xl font-semibold">
          {t("trx.title")} ({total})
        </h1>
        <RefreshButton />
      </div>

      {filtersActive && total > 0 && (
        <Link href={PATH} className="inline-block text-sm text-accent hover:underline">
          {t("trx.clearFilters")}
        </Link>
      )}

      {total === 0 ? (
        <div className={`${card} p-10 text-center text-muted`}>
          {filtersActive ? (
            <>
              <p>{t("trx.noMatch")}</p>
              <Link href={PATH} className="mt-3 inline-block text-sm text-accent hover:underline">
                {t("trx.clearFilters")}
              </Link>
            </>
          ) : (
            t("trx.empty")
          )}
        </div>
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[960px] text-sm">
            <thead>
              <tr className="bg-surface-2 text-left text-muted">
                <th className="px-4 py-3 font-medium">{t("trx.amount")}</th>
                <th aria-sort={ariaSort("type")} className={cn("px-4 py-3 font-medium", typeSel.length > 0 && "bg-line/40")}>
                  <span className="flex items-center justify-between gap-2">
                    {t("trx.type")}
                    <span className="flex items-center">
                      {sortLink("type", t("trx.type"))}
                      <ColumnFilter
                        path={PATH}
                        param="type"
                        label={t("trx.type")}
                        options={typeOpts}
                        selected={typeSel}
                        baseQuery={qs("type")}
                        searchable
                      />
                    </span>
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">{t("trx.email")}</th>
                <th className="px-4 py-3 font-medium">{t("trx.phone")}</th>
                <th aria-sort={ariaSort("method")} className={cn("px-4 py-3 font-medium", methodSel.length > 0 && "bg-line/40")}>
                  <span className="flex items-center justify-between gap-2">
                    {t("trx.method")}
                    <span className="flex items-center">
                      {sortLink("method", t("trx.method"))}
                      <ColumnFilter
                        path={PATH}
                        param="method"
                        label={t("trx.method")}
                        options={methodOpts}
                        selected={methodSel}
                        baseQuery={qs("method")}
                        searchable
                      />
                    </span>
                  </span>
                </th>
                <th className={cn("px-4 py-3 font-medium", status && "bg-line/40")}>
                  <span className="flex items-center justify-between gap-2">
                    {t("trx.status")}
                    <ColumnFilter
                      path={PATH}
                      param="status"
                      label={t("trx.status")}
                      options={statusOpts}
                      selected={status ? [status] : []}
                      baseQuery={qs("status")}
                      multi={false}
                    />
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">{t("trx.initiated")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const st = txStatus(r.status);
                const email = maskEmail(r.email);
                const phone = maskPhone(r.phone);
                return (
                  <tr key={r.id} className="border-t border-line hover:bg-surface-2">
                    <td className="whitespace-nowrap px-4 py-3 align-middle font-medium">
                      {Number(r.total).toLocaleString("en-US")} {r.currency}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span
                        className={cn(
                          "inline-block whitespace-nowrap rounded-md border px-2 py-0.5 text-xs",
                          TYPE_CLASS[r.type] ?? TYPE_DEFAULT,
                        )}
                      >
                        {typeLabel(r.type)}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle">{email ?? <span className="text-muted">{t("trx.none")}</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle">
                      {phone ?? <span className="text-muted">{t("trx.none")}</span>}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <MethodBadge raw={r.method} none={t("trx.none")} />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span className={cn("inline-block rounded-md border px-2 py-0.5 text-xs", STATUS_CLASS[st])}>
                        {t(`trx.status.${st}` as Key)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle" title={fullDate(r.createdAt)}>
                      {ago(r.createdAt, t)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Pager page={page} pages={pages} hrefFor={(n) => href({}, n)} />
          <PerPageSelect path={PATH} value={perPage} options={PER_PAGE_OPTIONS} extra={extra} />
        </div>
      )}
    </div>
  );
}
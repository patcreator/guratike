"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { EventItem } from "@/lib/events/types";
import { t, type Lang } from "@/lib/i18n";

/* ---------- local helpers (Africa/Kigali) ---------- */

const TZ = "Africa/Kigali";

const WHEN = [
  { id: "any", label: "Any date" },
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "week", label: "Next 7 days" },
  { id: "weekend", label: "This weekend" },
  { id: "month", label: "This month" },
] as const;
type When = (typeof WHEN)[number]["id"];

const SORTS = [
  { id: "soonest", label: "Soonest first" },
  { id: "latest", label: "Latest first" },
  { id: "priceAsc", label: "Price: low to high" },
  { id: "priceDesc", label: "Price: high to low" },
  { id: "name", label: "Name A–Z" },
] as const;
type Sort = (typeof SORTS)[number]["id"];

const todayKey = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const addDays = (key: string, n: number) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const weekday = (key: string) => new Date(`${key}T00:00:00Z`).getUTCDay();

function matchesWhen(when: When, dateKey: string): boolean {
  if (when === "any") return true;
  const today = todayKey();
  switch (when) {
    case "today":
      return dateKey === today;
    case "tomorrow":
      return dateKey === addDays(today, 1);
    case "week":
      return dateKey >= today && dateKey <= addDays(today, 6);
    case "weekend": {
      const dow = weekday(today); // 0 Sun … 6 Sat
      const sat = dow === 0 ? addDays(today, -1) : addDays(today, 6 - dow);
      const sun = addDays(sat, 1);
      return dateKey === sat || dateKey === sun;
    }
    case "month":
      return dateKey.slice(0, 7) === today.slice(0, 7);
  }
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TZ,
});
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TZ,
});

function price(p: number | null): string {
  if (p === null) return "Tickets soon";
  if (p === 0) return "Free";
  return `From RWF ${p.toLocaleString("en-US")}`;
}

const isWhen = (v: string): v is When => WHEN.some((w) => w.id === v);
const isSort = (v: string): v is Sort => SORTS.some((s) => s.id === v);

/* ---------- component ---------- */

type Initial = { q: string; category: string; city: string; when: string; sort: string };

const field =
  "h-10 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-yellow-400";

export default function EventsView({
  events,
  lang,
  initial,
}: {
  events: EventItem[];
  lang: Lang;
  initial: Initial;
}) {
  const [q, setQ] = useState(initial.q);
  const [cat, setCat] = useState(initial.category);
  const [city, setCity] = useState(initial.city);
  const [when, setWhen] = useState<When>(isWhen(initial.when) ? initial.when : "any");
  const [sort, setSort] = useState<Sort>(isSort(initial.sort) ? initial.sort : "soonest");

  // keep the URL shareable without triggering a navigation
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const sync = (k: string, v: string, def = "") =>
      v && v !== def ? p.set(k, v) : p.delete(k);
    sync("q", q.trim());
    sync("category", cat);
    sync("city", city);
    sync("when", when, "any");
    sync("sort", sort, "soonest");
    const qs = p.toString();
    window.history.replaceState(
      null,
      "",
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
    );
  }, [q, cat, city, when, sort]);

  const categories = useMemo(() => {
    const m = new Map<string, { name: string; count: number }>();
    for (const e of events) {
      if (!e.categorySlug) continue;
      const cur = m.get(e.categorySlug);
      if (cur) cur.count++;
      else m.set(e.categorySlug, { name: e.categoryName ?? e.categorySlug, count: 1 });
    }
    return [...m.entries()].map(([slug, v]) => ({ slug, ...v }));
  }, [events]);

  const cities = useMemo(
    () => [...new Set(events.map((e) => e.city).filter(Boolean))].sort(),
    [events],
  );

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = events.filter((e) => {
      if (cat && e.categorySlug !== cat) return false;
      if (city && e.city !== city) return false;
      if (!matchesWhen(when, e.dateKey)) return false;
      if (needle) {
        const hay = [e.title, e.city, e.venue, e.organizer, e.categoryName, ...(e.tags ?? [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    const priceOf = (e: EventItem, nullVal: number) => e.price ?? nullVal;
    list.sort((a, b) => {
      switch (sort) {
        case "latest":
          return b.startsAt - a.startsAt;
        case "priceAsc":
          return priceOf(a, Infinity) - priceOf(b, Infinity);
        case "priceDesc":
          return priceOf(b, -1) - priceOf(a, -1);
        case "name":
          return a.title.localeCompare(b.title);
        default:
          return a.startsAt - b.startsAt;
      }
    });
    return list;
  }, [events, q, cat, city, when, sort]);

  const dirty = q || cat || city || when !== "any" || sort !== "soonest";
  const reset = () => {
    setQ("");
    setCat("");
    setCity("");
    setWhen("any");
    setSort("soonest");
  };

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
      active
        ? "border-yellow-400 bg-yellow-400 text-black"
        : "border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-yellow-400"
    }`;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          {t(lang, "events.title")}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t(lang, "events.subtitle")}</p>
      </header>

      {/* search + selects */}
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t(lang, "search.placeholder")}
          className={`${field} w-full`}
          aria-label={t(lang, "search.placeholder")}
        />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={field}
          aria-label={t(lang, "events.allCities")}
        >
          <option value="">{t(lang, "events.allCities")}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={when}
          onChange={(e) => setWhen(e.target.value as When)}
          className={field}
          aria-label={t(lang, "filters.when")}
        >
          {WHEN.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className={field}
          aria-label={t(lang, "filters.sort")}
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={reset}
          disabled={!dirty}
          className="h-10 rounded-lg border border-[var(--line)] px-4 text-sm font-medium text-[var(--text)] transition hover:border-yellow-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t(lang, "filters.reset")}
        </button>
      </div>

      {/* category chips */}
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <button type="button" className={chip(cat === "")} onClick={() => setCat("")}>
          {t(lang, "categories.all")}
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={chip(cat === c.slug)}
            onClick={() => setCat(cat === c.slug ? "" : c.slug)}
          >
            {c.name} <span className="opacity-60">· {c.count}</span>
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-[var(--muted)]" aria-live="polite">
        {t(lang, "events.results").replace("{n}", String(results.length))}
      </p>

      {/* grid */}
      {results.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--line)] p-12 text-center text-[var(--muted)]">
          {t(lang, "home.noMatch")}
        </div>
      ) : (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((e) => (
            <li key={e.id}>
              <Link
                href={`/events/${e.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] transition hover:-translate-y-0.5 hover:border-yellow-400"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-yellow-400/30 to-[var(--line)]">
                  {e.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={e.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : null}
                  {e.categoryName ? (
                    <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
                      {e.categoryName}
                    </span>
                  ) : null}
                  {e.featured ? (
                    <span className="absolute right-3 top-3 rounded-full bg-yellow-400 px-2.5 py-1 text-xs font-bold text-black">
                      ★
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-yellow-500">
                    {dateFmt.format(e.startsAt)} · {timeFmt.format(e.startsAt)}
                  </p>
                  <h2 className="line-clamp-2 text-base font-semibold leading-snug text-[var(--text)]">
                    {e.title}
                  </h2>
                  <p className="line-clamp-1 text-sm text-[var(--muted)]">
                    {[e.venue, e.city].filter(Boolean).join(", ")}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <span className="flex min-w-0 items-center gap-2 text-xs text-[var(--muted)]">
                      {e.organizerAvatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={e.organizerAvatar}
                          alt=""
                          className="h-5 w-5 shrink-0 rounded-full object-cover"
                        />
                      ) : null}
                      <span className="truncate">{e.organizer}</span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-[var(--text)]">
                      {price(e.price)}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
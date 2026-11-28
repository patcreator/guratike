"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpDown, CalendarDays, ChevronRight, Filter, Tag } from "lucide-react";
import { CategoryPanel } from "@/components/events/CategoryPanel";
import { CheckoutPanel } from "@/components/events/CheckoutPanel";
import { DateFilterRow } from "@/components/events/DateFilters";
import { ActiveEventCard, EventCard } from "@/components/events/EventCard";
import { EventModal } from "@/components/events/EventModal";
import { SearchBar } from "@/components/events/SearchBar";
import { Chip } from "@/components/ui/Chip";
import { useMounted } from "@/components/ui/hooks";
import { MenuSection, Offcanvas } from "@/components/ui/Offcanvas";
import { OptionRow, Popover } from "@/components/ui/Popover";
import { T } from "@/components/ui/theme";
import { ALL_PRESET_CHIPS, SORT_OPTIONS } from "@/lib/events/constants";
import { matchesDatePreset } from "@/lib/events/date-helpers";
import type { CategoryItem, DatePreset, EventItem, SortBy } from "@/lib/events/types";
import { cn } from "@/lib/format";
import { t } from "@/lib/i18n";

export function HomeView({
  events,
  categories,
  lang,
}: {
  events: EventItem[];
  categories: CategoryItem[];
  lang: string;
}) {
  const mounted = useMounted();

  // "" means "all" for location and category
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [preset, setPreset] = useState<DatePreset>("all");
  const [category, setCategory] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("date");
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Event currently shown in the modal (null = closed)
  const [selected, setSelected] = useState<EventItem | null>(null);

  const hasActiveFilters =
    query !== "" || location !== "" || date !== "" || preset !== "all" ||
    category !== "" || categorySearch !== "" || sortBy !== "date";

  const resetFilters = () => {
    setQuery("");
    setLocation("");
    setDate("");
    setPreset("all");
    setCategory("");
    setCategorySearch("");
    setSortBy("date");
  };

  // Preset and exact date are mutually exclusive. Clicking the active preset again clears it.
  const handlePresetChange = (next: DatePreset) => {
    setPreset((prev) => (prev === next ? "all" : next));
    setDate("");
  };
  const handleDateChange = (value: string) => {
    setDate(value);
    if (value) setPreset("all");
  };

  // Derived from the data
  const cities = [...new Set(events.map((e) => e.city))].sort();
  const eventDates = new Set(events.map((e) => e.dateKey));
  const counts: Record<string, number> = { "": events.length };
  for (const e of events) {
    if (e.categorySlug) counts[e.categorySlug] = (counts[e.categorySlug] ?? 0) + 1;
  }

  const q = query.trim().toLowerCase();
  const filtered = events
    .filter((e) => {
      const matchQuery =
        !q ||
        [e.title, e.organizer, e.categoryName, e.venue, e.city, ...e.tags].some((v) =>
          v?.toLowerCase().includes(q),
        );
      return (
        matchQuery &&
        (!location || e.city === location) &&
        (!category || e.categorySlug === category) &&
        (!date || e.dateKey === date) &&
        matchesDatePreset(e.dateKey, preset)
      );
    })
    .sort((a, b) => {
      if (sortBy === "price") {
        const pa = a.price ?? Number.MAX_SAFE_INTEGER; // events without tickets go last
        const pb = b.price ?? Number.MAX_SAFE_INTEGER;
        return pa - pb || a.startsAt - b.startsAt;
      }
      if (sortBy === "name") return a.title.localeCompare(b.title);
      return a.startsAt - b.startsAt;
    });

  const featured = filtered.filter((e) => e.featured);
  // Depends on the current time, so only computed after mount
  const active = mounted ? filtered.filter((e) => e.startsAt > Date.now()) : [];

  const categoryPanel = (
    <CategoryPanel
      lang={lang}
      categories={categories}
      counts={counts}
      selected={category}
      onSelect={setCategory}
      search={categorySearch}
      onSearch={setCategorySearch}
    />
  );

  return (
    <div className={cn("flex flex-col font-sans text-sm md:h-[calc(87dvh-3.5rem)] md:overflow-hidden", T.page)}>
      <SearchBar
        lang={lang}
        query={query}
        onQuery={setQuery}
        cities={cities}
        location={location}
        onLocation={setLocation}
        date={date}
        onDate={handleDateChange}
        eventDates={eventDates}
        onOpenFilters={() => setFiltersOpen(true)}
        filtersActive={hasActiveFilters}
      />

      <div className="mx-auto flex w-full max-w-[1600px] md:min-h-0 md:flex-1 md:overflow-hidden">
        {/* Left: categories */}
        <aside className={cn("hidden w-56 shrink-0 overflow-y-auto border-r md:block", T.panel, T.border)}>
          <div className="p-2">{categoryPanel}</div>
        </aside>

        {/* Center */}
        <main className="min-w-0 flex-1 p-3 md:overflow-y-auto">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Popover
              ariaLabel={t(lang, "filters.sort")}
              buttonClass={cn("flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-yellow-400", T.panel, T.border)}
              panelClass="w-48"
              label={<><ArrowUpDown size={14} /> {t(lang, "filters.sort")}</>}
            >
              {(close) =>
                SORT_OPTIONS.map((s) => (
                  <OptionRow key={s.id} selected={sortBy === s.id} onClick={() => { setSortBy(s.id); close(); }}>
                    {s.label}
                  </OptionRow>
                ))
              }
            </Popover>

            <DateFilterRow datePreset={preset} onSelect={handlePresetChange} />

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className={cn("ml-auto flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors", T.neutralBtn)}
              >
                <Filter size={16} /> {t(lang, "filters.reset")}
              </button>
            )}
          </div>

          {/* Happening near you */}
          <section className="mb-8">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="text-xl font-bold">{t(lang, "home.near")}</h2>
                <p className={cn("mt-1 text-xs", T.muted)}>
                  {t(lang, "home.eventsIn").replace("{place}", location || "Rwanda")}
                </p>
              </div>
              <Link href="/events" className="flex items-center text-xs font-semibold text-yellow-500 hover:underline">
                {t(lang, "home.viewAll")} <ChevronRight size={14} />
              </Link>
            </div>

            {filtered.length === 0 ? (
              <p className={cn("text-sm", T.muted)}>{t(lang, "home.noMatch")}</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filtered.slice(0, 3).map((e) => (
                  <EventCard key={e.id} event={e} onSelect={setSelected} />
                ))}
              </div>
            )}
          </section>

          {/* Featured */}
          {featured.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-3 text-xl font-bold">{t(lang, "home.featured")}</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {featured.map((e) => (
                  <EventCard key={e.id} event={e} onSelect={setSelected} />
                ))}
              </div>
            </section>
          )}

          {/* Active (scrollable) */}
          <section className="mb-4">
            <div className="mb-3 flex items-end justify-between">
              <h2 className="text-xl font-bold">{t(lang, "home.active")}</h2>
              <span className={cn("flex items-center gap-1 text-xs", T.primaryText)}>
                <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" /> {t(lang, "home.live")}
              </span>
            </div>

            {mounted &&
              (active.length === 0 ? (
                <p className={cn("text-sm", T.muted)}>{t(lang, "home.noActive")}</p>
              ) : (
                <div className="max-h-[420px] overflow-y-auto pr-1">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {active.map((e) => (
                      <ActiveEventCard key={e.id} event={e} onSelect={setSelected} />
                    ))}
                  </div>
                </div>
              ))}
          </section>
        </main>
      </div>

      {/* Mobile filters */}
      <Offcanvas
        open={filtersOpen}
        side="right"
        title={t(lang, "filters.title")}
        onClose={() => setFiltersOpen(false)}
        footer={
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="w-full cursor-pointer rounded-lg bg-yellow-400 py-2.5 text-sm font-bold text-black transition-colors hover:bg-yellow-300"
          >
            {t(lang, "filters.show")} ({filtered.length})
          </button>
        }
      >
        <div className="space-y-6">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className={cn("flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors", T.neutralBtn)}
            >
              <Filter size={16} /> {t(lang, "filters.reset")}
            </button>
          )}

          <MenuSection title={t(lang, "filters.when")} icon={<CalendarDays size={14} />}>
            <div className="flex flex-wrap gap-2">
              {ALL_PRESET_CHIPS.map((p) => (
                <Chip key={p.id} active={preset === p.id} onClick={() => handlePresetChange(p.id)}>
                  {p.label}
                </Chip>
              ))}
            </div>
          </MenuSection>

          <MenuSection title={t(lang, "filters.categories")} icon={<Tag size={14} />}>
            {categoryPanel}
          </MenuSection>
        </div>
      </Offcanvas>

      {/* Event details modal */}
      <EventModal event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
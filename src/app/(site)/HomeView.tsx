"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpDown, CalendarDays, Filter } from "lucide-react";
import { DateFilterRow } from "@/components/events/DateFilters";
import { EventModal } from "@/components/events/EventModal";
import { SearchBar } from "@/components/events/SearchBar";
import {
  CategoryTiles,
  FeaturedCard,
  Section,
  SlimBanner,
} from "@/components/home/sections";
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

type Props = {
  events: EventItem[];
  categories: CategoryItem[];
  lang: string;
};

function HomeViewInner({ events, categories, lang }: Props) {
  const mounted = useMounted();
  const params = useSearchParams();

  // Initial state comes from the URL, so a shared link restores the same view
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [location, setLocation] = useState(() => params.get("city") ?? "");
  const [date, setDate] = useState(() => params.get("date") ?? "");
  const [preset, setPreset] = useState<DatePreset>(() => (params.get("when") as DatePreset) || "all");
  const [category, setCategory] = useState(() => params.get("cat") ?? "");
  const [categorySearch, setCategorySearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>(() => (params.get("sort") as SortBy) || "date");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<EventItem | null>(null);

  // Ended events still open the details modal. The modal and the APIs block buying.
  const handleSelect = (event: EventItem) => setSelected(event);

  // Keep the URL in sync as the user searches and browses (defaults are left out)
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set("q", query.trim());
    if (location) next.set("city", location);
    if (date) next.set("date", date);
    if (preset !== "all") next.set("when", preset);
    if (category) next.set("cat", category);
    if (sortBy !== "date") next.set("sort", sortBy);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [query, location, date, preset, category, sortBy]);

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

  const q = query.trim().toLowerCase();
  const filtered = events
    .filter((e) => {
      // Ended events are hidden unless the user is searching.
      // Depends on the clock, so only applied after mount (keeps server and client HTML equal).
      if (mounted && !q && e.startsAt <= Date.now()) return false;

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

  return (
    <div className={cn("font-sans text-sm", T.page)}>
      <SlimBanner />

      <div className="mx-auto max-w-[1600px] px-4 pt-3 lg:px-12">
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
      </div>

      <main className="mx-auto max-w-[1600px] px-4 pb-10 pt-3 lg:px-12">
        <CategoryTiles categories={categories} selected={category} onSelect={setCategory} />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Popover
            ariaLabel={t(lang, "filters.sort")}
            buttonClass={cn(
              "flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-yellow-400",
              T.panel,
              T.border,
            )}
            panelClass="w-48"
            label={
              <>
                <ArrowUpDown size={14} /> {t(lang, "filters.sort")}
              </>
            }
          >
            {(close) =>
              SORT_OPTIONS.map((s) => (
                <OptionRow
                  key={s.id}
                  selected={sortBy === s.id}
                  onClick={() => {
                    setSortBy(s.id);
                    close();
                  }}
                >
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
              className={cn(
                "ml-auto flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                T.neutralBtn,
              )}
            >
              <Filter size={16} /> {t(lang, "filters.reset")}
            </button>
          )}
        </div>

        <Section title={t(lang, "home.near")}>
          {filtered.length === 0 ? (
            <p className={cn("text-sm", T.muted)}>{t(lang, "home.noMatch")}</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((e) => (
                <FeaturedCard key={e.id} event={e} mounted={mounted} onSelect={handleSelect} />
              ))}
            </div>
          )}
        </Section>
      </main>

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
            className="w-full cursor-pointer rounded-lg bg-[#F7931E] py-2.5 text-sm font-bold text-black transition-colors hover:brightness-110"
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
              className={cn(
                "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                T.neutralBtn,
              )}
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
        </div>
      </Offcanvas>

      <EventModal event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// Suspense is required by Next.js when a client component reads the URL with useSearchParams
export function HomeView(props: Props) {
  return (
    <Suspense fallback={null}>
      <HomeViewInner {...props} />
    </Suspense>
  );
}

export default HomeView;
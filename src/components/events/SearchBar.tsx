"use client";

import { MapPin, Search, SlidersHorizontal } from "lucide-react";
import { OptionRow, Popover } from "@/components/ui/Popover";
import { T } from "@/components/ui/theme";
import { cn } from "@/lib/format";
import { t } from "@/lib/i18n";
import { DatePicker } from "./DatePicker";

export function SearchBar({
  lang,
  query,
  onQuery,
  cities,
  location,
  onLocation,
  date,
  onDate,
  eventDates,
  onOpenFilters,
  filtersActive,
}: {
  lang: string;
  query: string;
  onQuery: (v: string) => void;
  cities: string[];
  location: string;
  onLocation: (v: string) => void;
  date: string;
  onDate: (v: string) => void;
  eventDates: Set<string>;
  onOpenFilters: () => void;
  filtersActive: boolean;
}) {
  return (
    <div className={cn("shrink-0 border-b px-3 pb-3 pt-3 md:px-4", T.border)}>
      <div
        className={cn(
          "mx-auto flex max-w-[1600px] flex-col gap-3 rounded-2xl px-4 py-2 md:flex-row md:items-center md:gap-4",
          T.bar,
        )}
      >
        {/* Text */}
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 border-b border-yellow-400">
          <Search size={18} className={cn("shrink-0", T.muted)} />
          <input
            type="text"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={t(lang, "search.placeholder")}
            className="w-full bg-transparent text-base outline-none placeholder:text-gray-400"
          />
        </div>

        {/* Location (cities come from the events in the database) */}
        <Popover
          ariaLabel="Location"
          wrapperClass="min-w-0 flex-1 border-b border-yellow-400"
          buttonClass="flex h-11 w-full items-center gap-2 bg-transparent text-left text-base"
          panelClass="w-full min-w-[12rem]"
          label={
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <MapPin size={18} className={cn("shrink-0", T.muted)} />
              <span className={cn("truncate", location ? "font-bold" : T.muted)}>
                {location || t(lang, "search.anywhere")}
              </span>
            </span>
          }
        >
          {(close) =>
            ["", ...cities].map((city) => (
              <OptionRow key={city || "all"} selected={location === city} onClick={() => { onLocation(city); close(); }}>
                {city || t(lang, "search.anywhere")}
              </OptionRow>
            ))
          }
        </Popover>

        <DatePicker lang={lang} value={date} onChange={onDate} eventDates={eventDates} />

        <div className="flex gap-2">
          <button
            type="button"
            aria-label={t(lang, "filters.title")}
            onClick={onOpenFilters}
            className={cn("relative flex h-11 w-14 shrink-0 cursor-pointer items-center justify-center rounded-lg border md:hidden", T.border, T.text)}
          >
            <SlidersHorizontal size={20} />
            {filtersActive && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-yellow-400" />}
          </button>
        </div>
      </div>
    </div>
  );
}
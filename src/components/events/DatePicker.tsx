"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useDropdown, useMounted } from "@/components/ui/hooks";
import { T } from "@/components/ui/theme";
import { WEEKDAYS } from "@/lib/events/constants";
import { dateKeyOf, formatDateLabel, toISO } from "@/lib/events/date-helpers";
import { cn } from "@/lib/format";
import { t } from "@/lib/i18n";

/** Custom calendar picker: no native date input. Dots mark days that have events. */
export function DatePicker({
  lang,
  value,
  onChange,
  eventDates,
}: {
  lang: string;
  value: string;
  onChange: (v: string) => void;
  eventDates: Set<string>;
}) {
  const { open, setOpen, ref } = useDropdown();
  const mounted = useMounted();
  const [view, setView] = useState(() => {
    const [y, m] = (value || dateKeyOf(Date.now())).split("-").map(Number);
    return { year: y, month: m - 1 };
  });

  const { year, month } = view;
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // Monday first
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  const todayKey = dateKeyOf(Date.now());

  const shift = (delta: number) =>
    setView(({ year: y, month: m }) => {
      const d = new Date(Date.UTC(y, m + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });

  const toggle = () => {
    if (!open && value) {
      const [y, m] = value.split("-").map(Number);
      setView({ year: y, month: m - 1 });
    }
    setOpen(!open);
  };

  const navBtn = cn("cursor-pointer rounded-lg p-1.5 transition-colors", T.hover);

  return (
    <div ref={ref} className="relative min-w-0 flex-1 border-b border-yellow-400">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label="Pick a date"
        className="flex h-11 w-full cursor-pointer items-center gap-2 bg-transparent text-left text-base"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <CalendarDays size={18} className={cn("shrink-0", T.muted)} />
          <span className={cn("truncate", value ? "font-bold" : T.muted)}>
            {value ? formatDateLabel(value, mounted) : t(lang, "search.anyDate")}
          </span>
        </span>
        <ChevronDown size={14} className={cn("shrink-0 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className={cn("absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border p-3 shadow-xl", T.menu, T.border)}>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Previous month" className={navBtn} onClick={() => shift(-1)}>
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-bold">
              {new Date(Date.UTC(year, month, 1)).toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </span>
            <button type="button" aria-label="Next month" className={navBtn} onClick={() => shift(1)}>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((d) => (
              <span key={d} className={cn("text-center text-[11px] font-semibold", T.muted)}>
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (day === null) return <span key={`e-${i}`} />;
              const iso = toISO(year, month, day);
              const selected = iso === value;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={cn(
                    "relative h-9 cursor-pointer rounded-lg text-sm transition-colors",
                    selected
                      ? "bg-yellow-400 font-bold text-black"
                      : cn(T.hover, iso === todayKey && "font-bold text-yellow-500"),
                  )}
                >
                  {day}
                  {eventDates.has(iso) && (
                    <span
                      className={cn(
                        "absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full",
                        selected ? "bg-black" : "bg-yellow-400",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className={cn("mt-3 flex items-center justify-between border-t pt-2", T.border)}>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className={cn("cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold transition-colors", T.muted, T.hover)}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayKey);
                setOpen(false);
              }}
              className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-yellow-500 transition-colors hover:bg-yellow-400/10"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
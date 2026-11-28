"use client";

import { Search, X } from "lucide-react";
import { T } from "@/components/ui/theme";
import type { CategoryItem } from "@/lib/events/types";
import { cn } from "@/lib/format";
import { t } from "@/lib/i18n";

/** Category search + list. Used in the left sidebar and the mobile Filters panel. Slug "" means All. */
export function CategoryPanel({
  lang,
  categories,
  counts,
  selected,
  onSelect,
  search,
  onSearch,
}: {
  lang: string;
  categories: CategoryItem[];
  counts: Record<string, number>;
  selected: string;
  onSelect: (slug: string) => void;
  search: string;
  onSearch: (v: string) => void;
}) {
  const items = [{ slug: "", name: t(lang, "categories.all") }, ...categories];
  const q = search.trim().toLowerCase();
  const visible = items.filter((c) => c.name.toLowerCase().includes(q));

  return (
    <div>
      <div className="relative mb-2">
        <Search className={cn("absolute left-2.5 top-1/2 -translate-y-1/2", T.muted)} size={14} />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t(lang, "categories.search")}
          className={cn("w-full rounded-lg border py-2 pl-8 pr-7 text-xs outline-none focus:border-yellow-400", T.field, T.border)}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Clear category search"
            className={cn("absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer hover:text-yellow-400", T.muted)}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <ul>
        {visible.map((c) => {
          const active = selected === c.slug;
          return (
            <li key={c.slug || "all"}>
              <button
                type="button"
                onClick={() => onSelect(c.slug)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors",
                  active ? "bg-yellow-400/10 text-yellow-500" : cn(T.text, T.hover),
                )}
              >
                <span className="text-xs font-medium uppercase">{c.name}</span>
                <span className={cn("text-[10px]", active ? "text-yellow-600" : T.muted)}>({counts[c.slug] ?? 0})</span>
              </button>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className={cn("px-3 py-4 text-center text-xs", T.muted)}>{t(lang, "categories.none")}</li>
        )}
      </ul>
    </div>
  );
}
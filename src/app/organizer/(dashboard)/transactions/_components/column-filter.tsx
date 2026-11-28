"use client";

import { Filter } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";

type Option = { value: string; label: string };

export function ColumnFilter({
  path,
  param,
  label,
  options,
  selected,
  baseQuery,
  multi = true,
  searchable = false,
}: {
  path: string;
  param: string;
  label: string;
  options: Option[];
  selected: string[];
  /** The other active params (sort, per page, other filters), without this filter and without `page`. */
  baseQuery: string;
  multi?: boolean;
  searchable?: boolean;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [draft, setDraft] = useState<string[]>(selected);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onScroll = (e: Event) => {
      if (!pop.current?.contains(e.target as Node)) close(); // let the option list scroll
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [pos]);

  function toggleOpen() {
    if (pos) return setPos(null);
    const r = btn.current!.getBoundingClientRect();
    setDraft(selected);
    setQ("");
    setPos({ top: r.bottom + 8, left: Math.max(8, Math.min(r.left, window.innerWidth - 264)) });
  }

  function pick(v: string) {
    setDraft((d) => (multi ? (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]) : [v]));
  }

  function apply(values: string[]) {
    const p = new URLSearchParams(baseQuery);
    if (values.length) p.set(param, values.join(","));
    const s = p.toString();
    setPos(null);
    router.push(s ? `${path}?${s}` : path);
  }

  const needle = q.trim().toLowerCase();
  const shown = needle ? options.filter((o) => o.label.toLowerCase().includes(needle)) : options;

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggleOpen}
        aria-label={t("trx.filterBy", { col: label })}
        title={t("trx.filterBy", { col: label })}
        aria-expanded={!!pos}
        className={cn(
          "flex size-6 items-center justify-center rounded",
          selected.length ? "text-accent" : "text-muted hover:text-fg",
        )}
      >
        <Filter className="size-4" />
      </button>

      {pos &&
        createPortal(
          <>
            <div className="fixed inset-0 z-40" onClick={() => setPos(null)} />
            <div
              ref={pop}
              role="dialog"
              aria-label={t("trx.filterBy", { col: label })}
              className="fixed z-50 w-64 rounded-xl border border-line bg-surface p-3 shadow-xl"
              style={{ top: pos.top, left: pos.left }}
            >
              {searchable && (
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("trx.filterSearch")}
                  className="mb-2 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-accent"
                />
              )}
              <ul className="max-h-64 space-y-0.5 overflow-y-auto">
                {shown.length === 0 && <li className="px-2 py-2 text-sm text-muted">{t("trx.filterNone")}</li>}
                {shown.map((o) => (
                  <li key={o.value}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-surface-2">
                      <input
                        type={multi ? "checkbox" : "radio"}
                        name={param}
                        checked={draft.includes(o.value)}
                        onChange={() => pick(o.value)}
                        className="size-4 accent-accent"
                      />
                      {o.label}
                    </label>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between">
                <button type="button" onClick={() => apply([])} className="text-sm text-muted hover:text-fg">
                  {t("trx.reset")}
                </button>
                <button
                  type="button"
                  onClick={() => apply(draft)}
                  className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-accent-fg hover:opacity-90"
                >
                  {t("trx.ok")}
                </button>
              </div>
            </div>
          </>,
          document.querySelector("[data-theme]") ?? document.body,
        )}
    </>
  );
}
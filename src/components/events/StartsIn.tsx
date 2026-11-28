"use client";

import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
}
const snapshot = () => Math.floor(Date.now() / 1000) * 1000;
const serverSnapshot = () => null;

const two = (n: number) => String(n).padStart(2, "0");

export function StartsIn({
  startsAt,
  endsAt,
}: {
  startsAt: number;
  endsAt: number | null;
}) {
  const now = useSyncExternalStore<number | null>(subscribe, snapshot, serverSnapshot);

  const end = endsAt ?? startsAt + 6 * 3600_000;
  const state: "loading" | "upcoming" | "live" | "ended" =
    now === null ? "loading" : now < startsAt ? "upcoming" : now < end ? "live" : "ended";

  const left = now === null ? 0 : Math.max(0, Math.floor((startsAt - now) / 1000));
  const d = Math.floor(left / 86400);
  const h = Math.floor((left % 86400) / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;

  const units: [string, string][] =
    state === "loading"
      ? [
          ["--", "Hrs"],
          ["--", "Min"],
          ["--", "Sec"],
        ]
      : d > 0
        ? [
            [two(d), "Days"],
            [two(h), "Hrs"],
            [two(m), "Min"],
            [two(s), "Sec"],
          ]
        : [
            [two(h), "Hrs"],
            [two(m), "Min"],
            [two(s), "Sec"],
          ];

  const label =
    state === "live" ? "Happening now" : state === "ended" ? "Event ended" : "Starts in";

  return (
    <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)]/60 px-6 py-6 text-center backdrop-blur">
      <p className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--muted)]">
        <span
          className={`h-2 w-2 rounded-full ${
            state === "ended" ? "bg-[var(--muted)]" : "animate-pulse bg-yellow-400"
          }`}
        />
        {label}
      </p>

      {state === "live" || state === "ended" ? null : (
        <div className="mt-4 flex items-start justify-center gap-3 sm:gap-5">
          {units.map(([v, l], i) => (
            <div key={l} className="flex items-start gap-3 sm:gap-5">
              <div>
                <div className="text-4xl font-extrabold tabular-nums leading-none text-[var(--text)] sm:text-6xl">
                  {v}
                </div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                  {l}
                </div>
              </div>
              {i < units.length - 1 && (
                <span className="text-3xl font-extrabold leading-none text-[var(--text)] sm:text-5xl">
                  :
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
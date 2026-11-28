"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const field =
  "rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent";

export function AnalyticsFilters({
  currency,
  currencies,
  from,
  to,
}: {
  currency: string;
  currencies: string[];
  from: string;
  to: string;
}) {
  const router = useRouter();
  const { t } = useI18n();

  function go(next: Partial<{ currency: string; from: string; to: string }>) {
    const p = new URLSearchParams({ currency, from, to, ...next });
    router.push(`/organizer?${p.toString()}`);
  }

  const todayIso = iso(new Date());
  const span = Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
  const preset = to === todayIso && [7, 30, 90].includes(span) ? String(span) : "custom";

  function setPreset(v: string) {
    if (v === "custom") return;
    const days = Number(v);
    go({ from: iso(new Date(Date.now() - (days - 1) * DAY)), to: todayIso });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select className={field} value={currency} onChange={(e) => go({ currency: e.target.value })}>
        {currencies.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select className={field} value={preset} onChange={(e) => setPreset(e.target.value)}>
        <option value="7">{t("analytics.last7")}</option>
        <option value="30">{t("analytics.last30")}</option>
        <option value="90">{t("analytics.last90")}</option>
        <option value="custom">{t("analytics.custom")}</option>
      </select>
      <input type="date" className={field} value={from} max={to} onChange={(e) => e.target.value && go({ from: e.target.value })} />
      <input type="date" className={field} value={to} min={from} onChange={(e) => e.target.value && go({ to: e.target.value })} />
    </div>
  );
}
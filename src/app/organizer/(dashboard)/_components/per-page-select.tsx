"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";

export function PerPageSelect({
  path,
  value,
  options,
  q,
  extra,
}: {
  path: string;
  value: number;
  options: readonly number[];
  q?: string;
  extra?: Record<string, string>;
}) {
  const router = useRouter();
  const { t } = useI18n();

  function change(n: string) {
    const p = new URLSearchParams(extra);
    if (q) p.set("q", q);
    p.set("per", n);
    router.push(`${path}?${p.toString()}`);
  }

  return (
    <select
      value={value}
      onChange={(e) => change(e.target.value)}
      aria-label={t("ord.perPage", { n: value })}
      className="rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
    >
      {options.map((n) => (
        <option key={n} value={n}>
          {t("ord.perPage", { n })}
        </option>
      ))}
    </select>
  );
}
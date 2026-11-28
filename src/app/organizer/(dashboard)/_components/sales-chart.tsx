"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";

export function SalesChart({
  data,
  currency,
}: {
  data: { label: string; sales: number }[];
  currency: string;
}) {
  const { t } = useI18n();
  const tick = { fill: "var(--muted)", fontSize: 12 };
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" strokeDasharray="4 4" />
          <XAxis dataKey="label" tick={tick} stroke="var(--line)" tickLine={false} minTickGap={24} />
          <YAxis tick={tick} tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
          <Tooltip
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              color: "var(--fg)",
            }}
            labelStyle={{ color: "var(--muted)" }}
            formatter={(v) => [`${Number(v).toLocaleString()} ${currency}`, t("analytics.sales")]}
          />
          <Area type="monotone" dataKey="sales" stroke="var(--accent)" strokeWidth={2} fill="url(#salesFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
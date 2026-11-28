"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { compact } from "@/lib/format";

const COLORS = ["#8b5cf6", "#38bdf8", "#f97316", "#10b981", "#f43f5e"];

export function TopEventsChart({ data }: { data: { title: string; sales: number }[] }) {
  return (
    <div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="sales"
              nameKey="title"
              outerRadius={90}
              stroke="none"
              label={(e) => compact(e.value as number)}
              labelLine={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                color: "var(--fg)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 space-y-2">
        {data.map((d, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span className="mt-1 size-3 shrink-0 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
            {d.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
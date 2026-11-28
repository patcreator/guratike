"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { T } from "./theme";

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
        active ? "border-yellow-400 bg-yellow-400 text-black" : cn(T.border, T.text, T.hover),
      )}
    >
      {children}
    </button>
  );
}
"use client";

import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/format";
import { useDropdown } from "./hooks";
import { T } from "./theme";

/** Generic dropdown: trigger button + floating panel. */
export function Popover({
  label,
  buttonClass,
  wrapperClass = "",
  panelClass = "w-48",
  align = "left",
  chevron = true,
  ariaLabel,
  children,
}: {
  label: ReactNode;
  buttonClass: string;
  wrapperClass?: string;
  panelClass?: string;
  align?: "left" | "right";
  chevron?: boolean;
  ariaLabel?: string;
  children: (close: () => void) => ReactNode;
}) {
  const { open, setOpen, ref } = useDropdown();
  return (
    <div ref={ref} className={cn("relative", wrapperClass)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn("cursor-pointer", buttonClass)}
      >
        {label}
        {chevron && (
          <ChevronDown size={14} className={cn("shrink-0 transition-transform", open && "rotate-180")} />
        )}
      </button>
      {open && (
        <div
          className={cn(
            "absolute top-full z-50 mt-2 rounded-xl border p-1.5 shadow-xl",
            T.menu,
            T.border,
            align === "right" ? "right-0" : "left-0",
            panelClass,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export function OptionRow({
  selected,
  onClick,
  children,
}: {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
        selected ? "bg-yellow-400/15 font-semibold text-yellow-500" : T.hover,
      )}
    >
      <span>{children}</span>
      {selected && <Check size={14} />}
    </button>
  );
}
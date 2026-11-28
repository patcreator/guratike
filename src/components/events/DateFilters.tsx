"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useDropdown } from "@/components/ui/hooks";
import { OptionRow } from "@/components/ui/Popover";
import { T } from "@/components/ui/theme";
import { GROUP_ICONS, NEXT_OPTIONS, QUICK_PRESETS, THIS_OPTIONS } from "@/lib/events/constants";
import type { DatePreset } from "@/lib/events/types";
import { cn } from "@/lib/format";

/** Single date filter button (Today / Tomorrow / Weekend). */
function DateChip({ icon, label, active, onClick }: { icon: ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
        active
          ? "border-yellow-400 bg-yellow-400 text-black"
          : cn(T.border, T.text, "hover:border-yellow-400 hover:text-yellow-500"),
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/** "This Week ▾" / "Next Week ▾": shows the current pick, the chevron opens the other options. */
function DateGroup({
  icon,
  title,
  options,
  datePreset,
  onSelect,
}: {
  icon: ReactNode;
  title: string;
  options: { id: DatePreset; label: string }[];
  datePreset: DatePreset;
  onSelect: (preset: DatePreset) => void;
}) {
  const { open, setOpen, ref } = useDropdown();
  const activeOption = options.find((o) => o.id === datePreset);
  const shown = activeOption ?? options[0];

  return (
    <div ref={ref} className="relative shrink-0">
      <div
        className={cn(
          "flex items-center overflow-hidden rounded-full border transition-colors",
          activeOption
            ? "border-yellow-400 bg-yellow-400 text-black"
            : cn(T.border, T.text, "hover:border-yellow-400"),
        )}
      >
        <button
          type="button"
          onClick={() => onSelect(shown.id)}
          className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap py-1.5 pl-3 pr-2 text-sm font-semibold"
        >
          {icon}
          {title} {shown.label}
        </button>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={`More ${title.toLowerCase()} options`}
          aria-expanded={open}
          className="cursor-pointer py-1.5 pl-1 pr-2.5"
        >
          <ChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} />
        </button>
      </div>

      {open && (
        <div className={cn("absolute left-0 top-full z-50 mt-2 w-40 rounded-xl border p-1.5 shadow-xl", T.menu, T.border)}>
          {options.map((o) => (
            <OptionRow key={o.id} selected={datePreset === o.id} onClick={() => { onSelect(o.id); setOpen(false); }}>
              {title} {o.label}
            </OptionRow>
          ))}
        </div>
      )}
    </div>
  );
}

/** Desktop row. On mobile the same presets live in the Filters panel. */
export function DateFilterRow({ datePreset, onSelect }: { datePreset: DatePreset; onSelect: (p: DatePreset) => void }) {
  const ThisIcon = GROUP_ICONS.this;
  const NextIcon = GROUP_ICONS.next;
  return (
    <div className="hidden flex-wrap items-center gap-2 md:flex">
      {QUICK_PRESETS.map((p) => {
        const Icon = p.icon;
        return (
          <DateChip
            key={p.id}
            icon={<Icon size={16} />}
            label={p.label}
            active={datePreset === p.id}
            onClick={() => onSelect(p.id)}
          />
        );
      })}
      <DateGroup icon={<ThisIcon size={16} />} title="This" options={THIS_OPTIONS} datePreset={datePreset} onSelect={onSelect} />
      <DateGroup icon={<NextIcon size={16} />} title="Next" options={NEXT_OPTIONS} datePreset={datePreset} onSelect={onSelect} />
    </div>
  );
}
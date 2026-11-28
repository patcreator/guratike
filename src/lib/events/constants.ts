import {
  CalendarClock, CalendarDays, CalendarRange, Hash, Laptop, Monitor,
  PartyPopper, Smartphone, Sunrise, type LucideIcon,
} from "lucide-react";
import type { CodeLabel, DatePreset, SortBy } from "./types";

// UI only for now: no backend behind the country switcher.
export const COUNTRIES: CodeLabel[] = [
  { code: "RW", label: "Rwanda" },
  { code: "BI", label: "Burundi" },
  { code: "UG", label: "Uganda" },
  { code: "KE", label: "Kenya" },
];

export const APPS: { label: string; hint: string; icon: LucideIcon }[] = [
  { label: "Android", hint: "Google Play", icon: Smartphone },
  { label: "iOS", hint: "App Store", icon: Smartphone },
  { label: "Windows", hint: "Desktop app", icon: Monitor },
  { label: "macOS", hint: "Desktop app", icon: Laptop },
  { label: "USSD", hint: "Works without internet", icon: Hash },
];

export const QUICK_PRESETS: { id: DatePreset; label: string; icon: LucideIcon }[] = [
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "tomorrow", label: "Tomorrow", icon: Sunrise },
  { id: "weekend", label: "Weekend", icon: PartyPopper },
];

export const THIS_OPTIONS: { id: DatePreset; label: string }[] = [
  { id: "this-week", label: "Week" },
  { id: "this-month", label: "Month" },
  { id: "this-year", label: "Year" },
];

export const NEXT_OPTIONS: { id: DatePreset; label: string }[] = [
  { id: "next-week", label: "Week" },
  { id: "next-month", label: "Month" },
  { id: "next-year", label: "Year" },
];

export const GROUP_ICONS = { this: CalendarClock, next: CalendarRange };

// Flat list for the mobile filters panel
export const ALL_PRESET_CHIPS: { id: DatePreset; label: string }[] = [
  ...QUICK_PRESETS.map((p) => ({ id: p.id, label: p.label })),
  ...THIS_OPTIONS.map((o) => ({ id: o.id, label: `This ${o.label}` })),
  ...NEXT_OPTIONS.map((o) => ({ id: o.id, label: `Next ${o.label}` })),
];

export const SORT_OPTIONS: { id: SortBy; label: string }[] = [
  { id: "date", label: "Date (Default)" },
  { id: "price", label: "Price: Low-High" },
  { id: "name", label: "Name A-Z" },
];

export const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
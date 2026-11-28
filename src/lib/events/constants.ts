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

export const APPS: { label: string; hint: string; icon: LucideIcon; url?: string }[] = [
  { label: "Android", hint: "Google Play", icon: Smartphone, url: "https://pub-763b71597acf47128ea7146f85f059e8.r2.dev/apps/GURATIKE.apk" },
  // { label: "iOS", hint: "App Store", icon: Smartphone, url: "https://apps.apple.com/app/id123456789" },
  { label: "Windows", hint: "Desktop app", icon: Monitor, url: "https://www.microsoft.com/store/apps/9NBLGGH4XVJQ" },
  // { label: "macOS", hint: "Desktop app", icon: Laptop, url: "https://apps.apple.com/app/id123456789" },
  // { label: "USSD", hint: "Works without internet", icon: Hash },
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
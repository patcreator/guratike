import React, { useState, useEffect, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Search, ChevronDown, ChevronLeft, ChevronRight, X, MapPin, Check,
  Ticket, Moon, Sun, Smartphone, Monitor, Laptop, Hash, Rss, Plus,
  Menu, SlidersHorizontal, Languages, Flag, Download,
  ArrowUpDown, Filter, Tag,
  CalendarDays, Sunrise, PartyPopper, CalendarClock, CalendarRange
} from 'lucide-react';

// --- TYPES ---
type Location = 'All' | 'Kigali' | 'Huye' | 'Musanze' | 'Gisenyi' | 'Nyagatare';
type Category = 'All' | 'Music' | 'Arts' | 'Sports' | 'Food' | 'Concert' | 'Cinema' | 'Adventures' | 'Performance' | 'Conferences' | 'Family' | 'Technology' | 'Fundraising' | 'Spirituality';
type SortBy = 'date' | 'price' | 'name';
type DatePreset =
  | 'all' | 'today' | 'tomorrow' | 'weekend'
  | 'this-week' | 'this-month' | 'this-year'
  | 'next-week' | 'next-month' | 'next-year';

interface EventItem {
  id: string;
  title: string;
  location: string;
  venue?: string;
  price: number;
  organization: string;
  image: string;
  category: Category;
  date: string;
  time?: string;
  isFeatured?: boolean;
}

interface CodeLabel { code: string; label: string }

// --- MOCK DATA ---
const EVENTS: EventItem[] = [
  { id: '0', title: 'Kingdom Nights - 10 Chapters Celebration', location: 'Kigali', venue: 'Kigali Universe', price: 10000, organization: 'Sports And Creation', image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&auto=format&fit=crop&q=60', category: 'Spirituality', date: '2026-11-20', time: '18:00' },
  { id: '10', title: 'Kigali Night Market', location: 'Kigali', venue: 'Kigali Heights', price: 3000, organization: 'Market RW', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=60', category: 'Food', date: '2026-11-21', time: '17:00' },
  { id: '1', title: 'Kigali Jazz Nights', location: 'Kigali', venue: 'Kigali Universe', price: 10000, organization: 'Jazz Rwanda', image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&auto=format&fit=crop&q=60', category: 'Music', date: '2026-11-22', time: '19:00', isFeatured: true },
  { id: '2', title: 'Tech Summit 2026', location: 'Kigali', venue: 'Kigali Convention Center', price: 50000, organization: 'TechHub', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60', category: 'Technology', date: '2026-11-25', time: '14:30', isFeatured: true },
  { id: '3', title: 'Huye Arts Expo', location: 'Huye', venue: 'Huye Arts Hall', price: 5000, organization: 'Arts Council', image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&auto=format&fit=crop&q=60', category: 'Arts', date: '2026-11-23', time: '10:00' },
  { id: '4', title: 'Musanze Food Fest', location: 'Musanze', venue: 'Musanze Grounds', price: 15000, organization: 'Foodies RW', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=60', category: 'Food', date: '2026-11-28', time: '12:00' },
  { id: '5', title: 'Gisenyi Beach Party', location: 'Gisenyi', venue: 'Lake Kivu Beach', price: 20000, organization: 'Lake Kivu Events', image: 'https://images.unsplash.com/photo-1533174000252-52d5d7e3c8c7?w=800&auto=format&fit=crop&q=60', category: 'Music', date: '2026-11-30', time: '16:00' },
  { id: '6', title: 'Nyagatare Sports Day', location: 'Nyagatare', venue: 'Nyagatare Stadium', price: 2000, organization: 'District Sports', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=60', category: 'Sports', date: '2026-12-02', time: '09:00' },
  { id: '9', title: 'New Year Gala Concert', location: 'Kigali', venue: 'Kigali Universe', price: 25000, organization: 'Gala Events', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&auto=format&fit=crop&q=60', category: 'Concert', date: '2027-01-15', time: '20:00' },
];

const CATEGORIES: Category[] = ['All', 'Music', 'Arts', 'Sports', 'Food', 'Concert', 'Cinema', 'Adventures', 'Performance', 'Conferences', 'Family', 'Technology', 'Fundraising', 'Spirituality'];
const LOCATIONS: Location[] = ['All', 'Kigali', 'Huye', 'Musanze', 'Gisenyi', 'Nyagatare'];

const LANGUAGES: CodeLabel[] = [
  { code: 'EN', label: 'English' },
  { code: 'RW', label: 'Kinyarwanda' },
  { code: 'FR', label: 'Français' },
];

const COUNTRIES: CodeLabel[] = [
  { code: 'RW', label: 'Rwanda' },
  { code: 'BI', label: 'Burundi' },
  { code: 'UG', label: 'Uganda' },
  { code: 'KE', label: 'Kenya' },
];

const APPS: { label: string; hint: string; icon: LucideIcon }[] = [
  { label: 'Android', hint: 'Google Play', icon: Smartphone },
  { label: 'iOS', hint: 'App Store', icon: Smartphone },
  { label: 'Windows', hint: 'Desktop app', icon: Monitor },
  { label: 'macOS', hint: 'Desktop app', icon: Laptop },
  { label: 'USSD', hint: 'Works without internet', icon: Hash },
];

const QUICK_PRESETS: { id: DatePreset; label: string; icon: LucideIcon }[] = [
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'tomorrow', label: 'Tomorrow', icon: Sunrise },
  { id: 'weekend', label: 'Weekend', icon: PartyPopper },
];

const THIS_OPTIONS: { id: DatePreset; label: string }[] = [
  { id: 'this-week', label: 'Week' },
  { id: 'this-month', label: 'Month' },
  { id: 'this-year', label: 'Year' },
];

const NEXT_OPTIONS: { id: DatePreset; label: string }[] = [
  { id: 'next-week', label: 'Week' },
  { id: 'next-month', label: 'Month' },
  { id: 'next-year', label: 'Year' },
];

const SORT_OPTIONS: { id: SortBy; label: string }[] = [
  { id: 'date', label: 'Date (Default)' },
  { id: 'price', label: 'Price: Low-High' },
  { id: 'name', label: 'Name A-Z' },
];

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

// --- THEME ---
// Every border gets an explicit colour from here, so nothing falls back to a black outline in light mode.
const getTheme = (dark: boolean) => ({
  dark,
  page: dark ? 'bg-[#0e0e0f] text-gray-100' : 'bg-gray-50 text-gray-900',
  header: dark ? 'bg-black' : 'bg-white',
  panel: dark ? 'bg-[#151515]' : 'bg-white',
  card: dark ? 'bg-[#1a1816]' : 'bg-white',
  menu: dark ? 'bg-[#1c1c1c]' : 'bg-white',
  field: dark ? 'bg-white/5' : 'bg-gray-100',
  bar: dark ? 'bg-[#141417]' : 'bg-gray-100',
  border: dark ? 'border-white/10' : 'border-gray-200',
  muted: dark ? 'text-gray-400' : 'text-gray-500',
  text: dark ? 'text-gray-200' : 'text-gray-700',
  hover: dark ? 'hover:bg-white/5' : 'hover:bg-gray-100',
  primaryText: dark ? 'text-yellow-400' : 'text-yellow-600',
});
type Theme = ReturnType<typeof getTheme>;

// --- HELPERS ---
const formatPrice = (price: number) =>
  price >= 1000 && price % 1000 === 0 ? `${price / 1000}K` : price.toLocaleString('en-US');

const pad = (n: number) => n.toString().padStart(2, '0');
const toISO = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const inRange = (d: Date, start: Date, endExclusive: Date) => d >= start && d < endExclusive;

const eventStart = (event: EventItem) => new Date(`${event.date}T${event.time ?? '23:59'}:00`);
const isEnded = (event: EventItem) => eventStart(event).getTime() <= Date.now();

const categoryCount = (cat: Category) =>
  cat === 'All' ? EVENTS.length : EVENTS.filter(e => e.category === cat).length;

const matchesDatePreset = (event: EventItem, preset: DatePreset): boolean => {
  if (preset === 'all') return true;

  const today = startOfDay(new Date());
  const day = new Date(`${event.date}T00:00:00`);
  const weekStart = addDays(today, -((today.getDay() + 6) % 7)); // Monday

  switch (preset) {
    case 'today':
      return day.getTime() === today.getTime();
    case 'tomorrow':
      return day.getTime() === addDays(today, 1).getTime();
    case 'weekend': {
      const saturday = addDays(weekStart, 5);
      return inRange(day, saturday, addDays(saturday, 2));
    }
    case 'this-week':
      return inRange(day, weekStart, addDays(weekStart, 7));
    case 'next-week':
      return inRange(day, addDays(weekStart, 7), addDays(weekStart, 14));
    case 'this-month':
      return day.getFullYear() === today.getFullYear() && day.getMonth() === today.getMonth();
    case 'next-month': {
      const next = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      return day.getFullYear() === next.getFullYear() && day.getMonth() === next.getMonth();
    }
    case 'this-year':
      return day.getFullYear() === today.getFullYear();
    case 'next-year':
      return day.getFullYear() === today.getFullYear() + 1;
    default:
      return true;
  }
};

// `relative` = false renders a plain date (safe for server rendering).
// `relative` = true adds "Today" / "Tomorrow", which depends on the clock, so only use it after mount.
const formatDateLabel = (date: string, relative = true) => {
  const day = new Date(`${date}T00:00:00`);
  const short = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  if (relative) {
    const today = startOfDay(new Date());
    if (day.getTime() === today.getTime()) return `Today, ${short}`;
    if (day.getTime() === addDays(today, 1).getTime()) return `Tomorrow, ${short}`;
  }
  return day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// --- HOOKS ---
// True only after the component has mounted in the browser. Used to avoid server/client mismatches.
const useMounted = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
};

const useCountdown = (date: string, time: string = '00:00') => {
  const target = new Date(`${date}T${time}:00`).getTime();
  // null on the server and on the first client render, so both produce the same HTML
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return { ended: false, d: 0, h: '--', m: '--', s: '--' };

  const diff = Math.max(0, Math.floor((target - now) / 1000));
  return {
    ended: target <= now,
    d: Math.floor(diff / 86400),
    h: pad(Math.floor((diff % 86400) / 3600)),
    m: pad(Math.floor((diff % 3600) / 60)),
    s: pad(diff % 60),
  };
};

// Open/close state that also closes on outside click and Escape
const useDropdown = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return { open, setOpen, ref };
};

// =====================================================================
// MAIN COMPONENT
// =====================================================================
const GuratikeEventInterface: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<Location>('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [categorySearch, setCategorySearch] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('date');
  const [language, setLanguage] = useState<CodeLabel>(LANGUAGES[0]);
  const [country, setCountry] = useState<CodeLabel>(COUNTRIES[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const mounted = useMounted();

  const t = getTheme(isDarkMode);

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedLocation !== 'All' ||
    selectedDate !== '' ||
    datePreset !== 'all' ||
    selectedCategory !== 'All' ||
    categorySearch !== '' ||
    sortBy !== 'date';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLocation('All');
    setSelectedDate('');
    setDatePreset('all');
    setSelectedCategory('All');
    setCategorySearch('');
    setSortBy('date');
  };

  // Date preset and exact date are mutually exclusive. Clicking the active preset again clears it.
  const handlePresetChange = (preset: DatePreset) => {
    setDatePreset(prev => (prev === preset ? 'all' : preset));
    setSelectedDate('');
  };

  const handleExactDateChange = (value: string) => {
    setSelectedDate(value);
    if (value) setDatePreset('all');
  };

  const filteredEvents = EVENTS.filter(event => {
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      event.title.toLowerCase().includes(q) ||
      event.organization.toLowerCase().includes(q) ||
      event.category.toLowerCase().includes(q);
    const matchLoc = selectedLocation === 'All' || event.location === selectedLocation;
    const matchCat = selectedCategory === 'All' || event.category === selectedCategory;
    const matchExactDate = !selectedDate || event.date === selectedDate;
    const matchPreset = matchesDatePreset(event, datePreset);
    return matchQuery && matchLoc && matchCat && matchExactDate && matchPreset;
  }).sort((a, b) => {
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'name') return a.title.localeCompare(b.title);
    return eventStart(a).getTime() - eventStart(b).getTime();
  });

  const featuredEvents = filteredEvents.filter(e => e.isFeatured);
  // Depends on the current time, so it is only computed after mount
  const activeEvents = mounted ? filteredEvents.filter(e => !isEnded(e)) : [];
  const eventDates = new Set(EVENTS.map(e => e.date));

  const ghostBtn = `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-semibold transition-colors ${t.text} ${t.hover}`;
  const fieldBtn = 'flex w-full items-center gap-2 h-11 bg-transparent text-base text-left';

  return (
    <div className={`font-sans text-sm flex flex-col h-screen overflow-hidden ${t.page}`}>
      <style>{`.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}`}</style>

      {/* ================= HEADER ================= */}
      <header className={`sticky top-0 z-50 flex-shrink-0 border-b ${t.header} ${t.border}`}>

        {/* SECTION 1: Desktop row (logo, nav, language, country, apps, buttons) */}
        <div className="hidden lg:flex items-center gap-2 px-4 py-2">
          <Logo t={t} />

          <nav className="flex items-center gap-1 ml-4">
            <a href="#" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold bg-yellow-400/10 cursor-pointer ${t.primaryText}`}>
              <Ticket size={16} /> Events
            </a>
            <a href="#" className={`${ghostBtn} cursor-pointer`}>
              <Rss size={16} /> Feeds
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            {/* Language */}
            <Popover
              t={t}
              ariaLabel="Language"
              buttonClass={ghostBtn}
              panelClass="w-48"
              align="right"
              label={<><Languages size={16} />{language.code}</>}
            >
              {close => LANGUAGES.map(l => (
                <OptionRow key={l.code} t={t} selected={language.code === l.code} onClick={() => { setLanguage(l); close(); }}>
                  {l.label}
                </OptionRow>
              ))}
            </Popover>

            {/* Country */}
            <Popover
              t={t}
              ariaLabel="Country"
              buttonClass={ghostBtn}
              panelClass="w-48"
              align="right"
              label={<><Flag size={16} />{country.code}</>}
            >
              {close => COUNTRIES.map(c => (
                <OptionRow key={c.code} t={t} selected={country.code === c.code} onClick={() => { setCountry(c); close(); }}>
                  {c.label}
                </OptionRow>
              ))}
            </Popover>

            {/* Apps */}
            <Popover
              t={t}
              ariaLabel="Apps"
              buttonClass={ghostBtn}
              panelClass="w-60"
              align="right"
              label={<><Download size={16} />Apps</>}
            >
              {close => APPS.map(a => {
                const Icon = a.icon;
                return (
                  <a
                    key={a.label}
                    href="#"
                    onClick={close}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${t.hover}`}
                  >
                    <Icon size={18} className={t.muted} />
                    <span className="flex flex-col leading-tight">
                      <span className="text-sm font-semibold">{a.label}</span>
                      <span className={`text-[11px] ${t.muted}`}>{a.hint}</span>
                    </span>
                  </a>
                );
              })}
            </Popover>

            <ThemeToggle t={t} onClick={() => setIsDarkMode(!isDarkMode)} />
          </div>

          <button className="flex items-center gap-1.5 bg-yellow-400 text-black font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-yellow-300 transition-colors cursor-pointer">
            <Plus size={14} /> Register your event
          </button>
          <button className={`border font-bold px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${t.border} ${t.text} ${t.hover}`}>
            LOGIN
          </button>
          <button className="border border-yellow-400 text-yellow-500 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-yellow-400/10 transition-colors cursor-pointer">
            SIGN UP
          </button>
        </div>

        {/* Mobile / tablet row: 2 menu icons */}
        <div className="flex lg:hidden items-center gap-2 px-3 py-2">
          <button
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className={`p-2 rounded-lg cursor-pointer transition-colors ${t.text} ${t.hover}`}
          >
            <Menu size={22} />
          </button>
          <Logo t={t} />
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle t={t} onClick={() => setIsDarkMode(!isDarkMode)} />
            <button
              aria-label="Open filters"
              onClick={() => setFiltersOpen(true)}
              className={`relative p-2 rounded-lg cursor-pointer transition-colors ${t.text} ${t.hover}`}
            >
              <SlidersHorizontal size={22} />
              {hasActiveFilters && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-yellow-400" />}
            </button>
          </div>
        </div>

        {/* SECTION 3: Search bar (date filters moved to the content area, next to Sort) */}
        <div className="px-3 md:px-4 pb-3 pt-2">
          <div className={`max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center gap-3 md:gap-4 rounded-2xl px-4 py-2 ${t.bar}`}>

            {/* Search text */}
            <div className="flex-1 min-w-0 flex items-center gap-2 h-11 border-b border-yellow-400">
              <Search size={18} className={`flex-shrink-0 ${t.muted}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events, organizers, categories..."
                className="w-full bg-transparent outline-none text-base placeholder:text-gray-400"
              />
            </div>

            {/* Location (custom dropdown) */}
            <Popover
              t={t}
              ariaLabel="Location"
              wrapperClass="flex-1 min-w-0 border-b border-yellow-400"
              buttonClass={fieldBtn}
              panelClass="w-full min-w-[12rem]"
              label={
                <span className="flex items-center gap-2 flex-1 min-w-0">
                  <MapPin size={18} className={`flex-shrink-0 ${t.muted}`} />
                  <span className={`truncate ${selectedLocation === 'All' ? t.muted : 'font-bold'}`}>
                    {selectedLocation === 'All' ? 'Anywhere' : selectedLocation}
                  </span>
                </span>
              }
            >
              {close => LOCATIONS.map(loc => (
                <OptionRow key={loc} t={t} selected={selectedLocation === loc} onClick={() => { setSelectedLocation(loc); close(); }}>
                  {loc === 'All' ? 'Anywhere' : loc}
                </OptionRow>
              ))}
            </Popover>

            {/* Date (custom calendar) */}
            <DatePicker t={t} value={selectedDate} onChange={handleExactDateChange} eventDates={eventDates} />

            <button
              aria-label="Search"
              className="h-11 w-full md:w-14 flex-shrink-0 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* ================= MAIN LAYOUT ================= */}
      <div className="flex max-w-[1600px] mx-auto w-full flex-1 overflow-hidden">

        {/* LEFT SIDEBAR */}
        <aside className={`w-56 flex-shrink-0 overflow-y-auto border-r hidden md:block ${t.panel} ${t.border}`}>
          <div className="p-2">
            <CategoryPanel
              t={t}
              search={categorySearch}
              onSearch={setCategorySearch}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>
        </aside>

        {/* CENTER CONTENT */}
        <main className="flex-1 overflow-y-auto p-3">

          {/* Sort + date filters + reset */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Popover
              t={t}
              ariaLabel="Sort"
              buttonClass={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors hover:border-yellow-400 ${t.panel} ${t.border}`}
              panelClass="w-48"
              label={<><ArrowUpDown size={14} /> Sort</>}
            >
              {close => SORT_OPTIONS.map(s => (
                <OptionRow key={s.id} t={t} selected={sortBy === s.id} onClick={() => { setSortBy(s.id); close(); }}>
                  {s.label}
                </OptionRow>
              ))}
            </Popover>

            {/* SECTION 2: Date filters (hidden on mobile, they live in the Filters offcanvas there) */}
            <div className="hidden md:flex flex-wrap items-center gap-2">
              {QUICK_PRESETS.map(p => {
                const Icon = p.icon;
                return (
                  <DateChip
                    key={p.id}
                    t={t}
                    icon={<Icon size={16} />}
                    label={p.label}
                    active={datePreset === p.id}
                    onClick={() => handlePresetChange(p.id)}
                  />
                );
              })}
              <DateGroup
                t={t}
                icon={<CalendarClock size={16} />}
                title="This"
                options={THIS_OPTIONS}
                datePreset={datePreset}
                onSelect={handlePresetChange}
              />
              <DateGroup
                t={t}
                icon={<CalendarRange size={16} />}
                title="Next"
                options={NEXT_OPTIONS}
                datePreset={datePreset}
                onSelect={handlePresetChange}
              />
            </div>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className={`ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${t.dark ? 'bg-[#2a2a2a] text-white hover:bg-[#333]' : 'bg-gray-200 text-gray-900 hover:bg-gray-300'}`}
              >
                <Filter size={16} /> Reset Filters
              </button>
            )}
          </div>

          {/* Happening Near You */}
          <section className="mb-8">
            <div className="flex justify-between items-end mb-3">
              <div>
                <h2 className="text-xl font-bold">Happening Near You</h2>
                <p className={`text-xs mt-1 ${t.muted}`}>
                  Events in {selectedLocation === 'All' ? country.label : selectedLocation}
                </p>
              </div>
              <button className="text-yellow-500 text-xs font-semibold flex items-center hover:underline cursor-pointer">
                View All <ChevronRight size={14} />
              </button>
            </div>

            {filteredEvents.length === 0 ? (
              <p className={`text-sm ${t.muted}`}>No events match your filters.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredEvents.slice(0, 3).map(event => (
                  <EventCard key={event.id} t={t} event={event} />
                ))}
              </div>
            )}
          </section>

          {/* Featured Events */}
          {featuredEvents.length > 0 && (
            <section className="mb-8">
              <h2 className="text-xl font-bold mb-3">Featured Events</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {featuredEvents.map(event => (
                  <EventCard key={event.id} t={t} event={event} />
                ))}
              </div>
            </section>
          )}

          {/* Active Events (scrollable cards) */}
          <section className="mb-4">
            <div className="flex justify-between items-end mb-3">
              <h2 className="text-xl font-bold">Active Events</h2>
              <span className={`text-xs flex items-center gap-1 ${t.primaryText}`}>
                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span> Live Updates
              </span>
            </div>

            {activeEvents.length === 0 ? (
              <p className={`text-sm ${t.muted}`}>No active events right now.</p>
            ) : (
              <div className="max-h-[420px] overflow-y-auto pr-1">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {activeEvents.map(event => (
                    <ActiveEventCard key={event.id} t={t} event={event} />
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className={`w-80 flex-shrink-0 border-l hidden lg:flex flex-col ${t.panel} ${t.border}`}>
          <CheckoutPanel t={t} />
        </aside>
      </div>

      {/* ================= OFFCANVAS 1: MENU ================= */}
      <Offcanvas t={t} open={menuOpen} side="left" title="Menu" onClose={() => setMenuOpen(false)}>
        <div className="space-y-6">
          <button className="w-full flex items-center justify-center gap-2 bg-yellow-400 text-black font-bold px-4 py-2.5 rounded-lg text-sm hover:bg-yellow-300 transition-colors cursor-pointer">
            <Plus size={16} /> Register your event
          </button>

          <div className="space-y-1">
            <a href="#" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold bg-yellow-400/10 cursor-pointer ${t.primaryText}`}>
              <Ticket size={18} /> Events
            </a>
            <a href="#" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${t.text} ${t.hover}`}>
              <Rss size={18} /> Feeds
            </a>
          </div>

          <MenuSection t={t} title="Language" icon={<Languages size={14} />}>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map(l => (
                <Chip key={l.code} t={t} active={language.code === l.code} onClick={() => setLanguage(l)}>{l.label}</Chip>
              ))}
            </div>
          </MenuSection>

          <MenuSection t={t} title="Country" icon={<Flag size={14} />}>
            <div className="flex flex-wrap gap-2">
              {COUNTRIES.map(c => (
                <Chip key={c.code} t={t} active={country.code === c.code} onClick={() => setCountry(c)}>{c.label}</Chip>
              ))}
            </div>
          </MenuSection>

          <MenuSection t={t} title="Apps" icon={<Download size={14} />}>
            <div className="space-y-1">
              {APPS.map(a => {
                const Icon = a.icon;
                return (
                  <a key={a.label} href="#" className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${t.hover}`}>
                    <Icon size={18} className={t.muted} />
                    <span className="flex flex-col leading-tight">
                      <span className="text-sm font-semibold">{a.label}</span>
                      <span className={`text-[11px] ${t.muted}`}>{a.hint}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </MenuSection>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${t.border} ${t.hover}`}
          >
            <span className="flex items-center gap-3">
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              {isDarkMode ? 'Light mode' : 'Dark mode'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button className={`border font-bold px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors ${t.border} ${t.text} ${t.hover}`}>LOGIN</button>
            <button className="border border-yellow-400 text-yellow-500 font-bold px-3 py-2 rounded-lg text-xs hover:bg-yellow-400/10 transition-colors cursor-pointer">SIGN UP</button>
          </div>
        </div>
      </Offcanvas>

      {/* ================= OFFCANVAS 2: FILTERS ================= */}
      <Offcanvas
        t={t}
        open={filtersOpen}
        side="right"
        title="Filters"
        onClose={() => setFiltersOpen(false)}
        footer={
          <button
            onClick={() => setFiltersOpen(false)}
            className="w-full bg-yellow-400 text-black font-bold py-2.5 rounded-lg text-sm hover:bg-yellow-300 transition-colors cursor-pointer"
          >
            Show {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
          </button>
        }
      >
        <div className="space-y-6">
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${t.dark ? 'bg-[#2a2a2a] text-white hover:bg-[#333]' : 'bg-gray-200 text-gray-900 hover:bg-gray-300'}`}
            >
              <Filter size={16} /> Reset Filters
            </button>
          )}

          <MenuSection t={t} title="When" icon={<CalendarDays size={14} />}>
            <div className="flex flex-wrap gap-2">
              {[...QUICK_PRESETS.map(p => ({ id: p.id, label: p.label })),
                ...THIS_OPTIONS.map(o => ({ id: o.id, label: `This ${o.label}` })),
                ...NEXT_OPTIONS.map(o => ({ id: o.id, label: `Next ${o.label}` }))].map(p => (
                <Chip key={p.id} t={t} active={datePreset === p.id} onClick={() => handlePresetChange(p.id)}>{p.label}</Chip>
              ))}
            </div>
          </MenuSection>

          <MenuSection t={t} title="Categories" icon={<Tag size={14} />}>
            <CategoryPanel
              t={t}
              search={categorySearch}
              onSearch={setCategorySearch}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </MenuSection>
        </div>
      </Offcanvas>
    </div>
  );
};

// =====================================================================
// SUB COMPONENTS
// =====================================================================

const Logo: React.FC<{ t: Theme }> = ({ t }) => (
  <h1 className={`text-2xl font-extrabold italic tracking-tighter cursor-pointer flex-shrink-0 ${t.dark ? 'text-yellow-400' : 'text-yellow-500'}`}>
    GURATIKE<span className={`text-sm font-normal not-italic ${t.muted}`}>.rw</span>
  </h1>
);

const ThemeToggle: React.FC<{ t: Theme; onClick: () => void }> = ({ t, onClick }) => (
  <button
    onClick={onClick}
    aria-label="Toggle theme"
    className={`p-2 rounded-full transition-colors cursor-pointer ${t.muted} ${t.hover}`}
  >
    {t.dark ? <Sun size={18} /> : <Moon size={18} />}
  </button>
);

// Generic dropdown: trigger button + floating panel
const Popover: React.FC<{
  t: Theme;
  label: React.ReactNode;
  buttonClass: string;
  wrapperClass?: string;
  panelClass?: string;
  align?: 'left' | 'right';
  chevron?: boolean;
  ariaLabel?: string;
  children: (close: () => void) => React.ReactNode;
}> = ({ t, label, buttonClass, wrapperClass = '', panelClass = 'w-48', align = 'left', chevron = true, ariaLabel, children }) => {
  const { open, setOpen, ref } = useDropdown();
  return (
    <div ref={ref} className={`relative ${wrapperClass}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`cursor-pointer ${buttonClass}`}
      >
        {label}
        {chevron && <ChevronDown size={14} className={`flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />}
      </button>
      {open && (
        <div className={`absolute top-full mt-2 z-50 p-1.5 rounded-xl border shadow-xl ${t.menu} ${t.border} ${align === 'right' ? 'right-0' : 'left-0'} ${panelClass}`}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
};

const OptionRow: React.FC<{ t: Theme; selected?: boolean; onClick: () => void; children: React.ReactNode }> = ({ t, selected, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors cursor-pointer ${
      selected ? 'bg-yellow-400/15 text-yellow-500 font-semibold' : t.hover
    }`}
  >
    <span>{children}</span>
    {selected && <Check size={14} />}
  </button>
);

const Chip: React.FC<{ t: Theme; active: boolean; onClick: () => void; children: React.ReactNode }> = ({ t, active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
      active ? 'bg-yellow-400 text-black border-yellow-400' : `${t.border} ${t.text} ${t.hover}`
    }`}
  >
    {children}
  </button>
);

const MenuSection: React.FC<{ t: Theme; title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ t, title, icon, children }) => (
  <div>
    <div className={`flex items-center gap-1.5 mb-2 text-[11px] font-bold uppercase tracking-wider ${t.muted}`}>
      {icon}
      {title}
    </div>
    {children}
  </div>
);

// Slide-in panel for small screens
const Offcanvas: React.FC<{
  t: Theme;
  open: boolean;
  side: 'left' | 'right';
  title: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ t, open, side, title, onClose, footer, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div className={`lg:hidden fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-label={title}
        className={`absolute top-0 bottom-0 w-80 max-w-[85vw] flex flex-col shadow-2xl transition-transform duration-300 ${t.menu} ${t.border} ${
          side === 'left' ? 'left-0 border-r' : 'right-0 border-l'
        } ${open ? 'translate-x-0' : side === 'left' ? '-translate-x-full' : 'translate-x-full'}`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${t.border}`}>
          <span className="font-bold text-base">{title}</span>
          <button
            onClick={onClose}
            aria-label="Close"
            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${t.muted} ${t.hover}`}
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
        {footer && <div className={`p-4 border-t ${t.border}`}>{footer}</div>}
      </aside>
    </div>
  );
};

// Single date filter button (Today / Tomorrow / Weekend)
const DateChip: React.FC<{ t: Theme; icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({ t, icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap flex-shrink-0 border transition-colors cursor-pointer ${
      active
        ? 'bg-yellow-400 text-black border-yellow-400'
        : `${t.border} ${t.text} hover:border-yellow-400 hover:text-yellow-500`
    }`}
  >
    {icon}
    {label}
  </button>
);

// "This Week ▾" / "Next Week ▾": shows the current pick, chevron opens the other options
const DateGroup: React.FC<{
  t: Theme;
  icon: React.ReactNode;
  title: string;
  options: { id: DatePreset; label: string }[];
  datePreset: DatePreset;
  onSelect: (preset: DatePreset) => void;
}> = ({ t, icon, title, options, datePreset, onSelect }) => {
  const { open, setOpen, ref } = useDropdown();
  const activeOption = options.find(o => o.id === datePreset);
  const shown = activeOption ?? options[0];
  const active = !!activeOption;

  return (
    <div ref={ref} className="relative flex-shrink-0">
      <div
        className={`flex items-center rounded-full border overflow-hidden transition-colors ${
          active ? 'bg-yellow-400 text-black border-yellow-400' : `${t.border} ${t.text} hover:border-yellow-400`
        }`}
      >
        <button
          onClick={() => onSelect(shown.id)}
          className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
        >
          {icon}
          {title} {shown.label}
        </button>
        <button
          onClick={() => setOpen(!open)}
          aria-label={`More ${title.toLowerCase()} options`}
          aria-expanded={open}
          className="pl-1 pr-2.5 py-1.5 cursor-pointer"
        >
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <div className={`absolute top-full left-0 mt-2 w-40 z-50 p-1.5 rounded-xl border shadow-xl ${t.menu} ${t.border}`}>
          {options.map(o => (
            <OptionRow key={o.id} t={t} selected={datePreset === o.id} onClick={() => { onSelect(o.id); setOpen(false); }}>
              {title} {o.label}
            </OptionRow>
          ))}
        </div>
      )}
    </div>
  );
};

// Custom calendar picker (no native date input, no dd/mm/yyyy guides)
const DatePicker: React.FC<{ t: Theme; value: string; onChange: (v: string) => void; eventDates: Set<string> }> = ({ t, value, onChange, eventDates }) => {
  const { open, setOpen, ref } = useDropdown();
  const mounted = useMounted();
  const [view, setView] = useState(() => {
    const base = value ? new Date(`${value}T00:00:00`) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const year = view.getFullYear();
  const month = view.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];

  const now = new Date();
  const todayISO = toISO(now.getFullYear(), now.getMonth(), now.getDate());

  const toggle = () => {
    if (!open && value) {
      const d = new Date(`${value}T00:00:00`);
      setView(new Date(d.getFullYear(), d.getMonth(), 1));
    }
    setOpen(!open);
  };

  const navBtn = `p-1.5 rounded-lg cursor-pointer transition-colors ${t.hover}`;

  return (
    <div ref={ref} className="relative flex-1 min-w-0 border-b border-yellow-400">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label="Pick a date"
        className="flex w-full items-center gap-2 h-11 bg-transparent text-base text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 flex-1 min-w-0">
          <CalendarDays size={18} className={`flex-shrink-0 ${t.muted}`} />
          <span className={`truncate ${value ? 'font-bold' : t.muted}`}>
            {value ? formatDateLabel(value, mounted) : 'Any date'}
          </span>
        </span>
        <ChevronDown size={14} className={`flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className={`absolute top-full right-0 mt-2 w-72 z-50 p-3 rounded-xl border shadow-xl ${t.menu} ${t.border}`}>
          <div className="flex items-center justify-between mb-2">
            <button type="button" aria-label="Previous month" className={navBtn} onClick={() => setView(new Date(year, month - 1, 1))}>
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-bold">
              {view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </span>
            <button type="button" aria-label="Next month" className={navBtn} onClick={() => setView(new Date(year, month + 1, 1))}>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map(d => (
              <span key={d} className={`text-center text-[11px] font-semibold ${t.muted}`}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (day === null) return <span key={`e-${i}`} />;
              const iso = toISO(year, month, day);
              const selected = iso === value;
              const isToday = iso === todayISO;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => { onChange(iso); setOpen(false); }}
                  className={`relative h-9 rounded-lg text-sm transition-colors cursor-pointer ${
                    selected
                      ? 'bg-yellow-400 text-black font-bold'
                      : `${t.hover} ${isToday ? 'text-yellow-500 font-bold' : ''}`
                  }`}
                >
                  {day}
                  {eventDates.has(iso) && (
                    <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${selected ? 'bg-black' : 'bg-yellow-400'}`} />
                  )}
                </button>
              );
            })}
          </div>

          <div className={`flex items-center justify-between mt-3 pt-2 border-t ${t.border}`}>
            <button
              type="button"
              onClick={() => { onChange(''); setOpen(false); }}
              className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${t.muted} ${t.hover}`}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => { onChange(todayISO); setOpen(false); }}
              className="px-2 py-1 rounded-lg text-xs font-semibold text-yellow-500 cursor-pointer hover:bg-yellow-400/10 transition-colors"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Category search + list (used in the left sidebar and the filters offcanvas)
const CategoryPanel: React.FC<{
  t: Theme;
  search: string;
  onSearch: (v: string) => void;
  selected: Category;
  onSelect: (c: Category) => void;
}> = ({ t, search, onSearch, selected, onSelect }) => {
  const visible = CATEGORIES.filter(cat => cat.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <div className="relative mb-2">
        <Search className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${t.muted}`} size={14} />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search categories..."
          className={`w-full border rounded-lg py-2 pl-8 pr-7 outline-none focus:border-yellow-400 text-xs ${t.field} ${t.border}`}
        />
        {search && (
          <button
            onClick={() => onSearch('')}
            aria-label="Clear category search"
            className={`absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer hover:text-yellow-400 ${t.muted}`}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <ul>
        {visible.map(cat => (
          <SidebarItem
            key={cat}
            t={t}
            name={cat.toUpperCase()}
            count={categoryCount(cat)}
            active={selected === cat}
            onClick={() => onSelect(cat)}
          />
        ))}
        {visible.length === 0 && (
          <li className={`px-3 py-4 text-xs text-center ${t.muted}`}>No categories found</li>
        )}
      </ul>
    </div>
  );
};

const SidebarItem: React.FC<{ t: Theme; name: string; count: number; active?: boolean; onClick?: () => void }> = ({ t, name, count, active, onClick }) => (
  <li>
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
        active ? 'bg-yellow-400/10 text-yellow-500' : `${t.text} ${t.hover}`
      }`}
    >
      <span className="text-xs font-medium">{name}</span>
      <span className={`text-[10px] ${active ? 'text-yellow-600' : t.muted}`}>({count})</span>
    </button>
  </li>
);

// Defined outside CountdownPill so React doesn't recreate them on every tick
const Seg: React.FC<{ value: string | number; label: string }> = ({ value, label }) => (
  <div className="flex flex-col items-center leading-tight">
    <span className="text-base font-bold tabular-nums">{value}</span>
    <span className="text-[10px] text-gray-300">{label}</span>
  </div>
);
const Sep: React.FC = () => <span className="font-bold text-base -mt-3">:</span>;

const CountdownPill: React.FC<{ date: string; time?: string }> = ({ date, time }) => {
  const { ended, d, h, m, s } = useCountdown(date, time);

  if (ended) {
    return (
      <div className="absolute top-3 left-3 z-10 bg-black/75 backdrop-blur-sm text-white rounded-xl px-3 py-2 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-gray-500" />
        <span className="text-sm font-bold">Ended</span>
      </div>
    );
  }

  return (
    <div className="absolute top-3 left-3 z-10 bg-black/75 backdrop-blur-sm text-white rounded-xl px-3 py-1.5 flex items-center gap-2">
      <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
      {d > 0 && (<><Seg value={d} label="Days" /><Sep /></>)}
      <Seg value={h} label="Hrs" />
      <Sep />
      <Seg value={m} label="Min" />
      <Sep />
      <Seg value={s} label="Sec" />
    </div>
  );
};

const EventCard: React.FC<{ t: Theme; event: EventItem }> = ({ t, event }) => (
  <div className={`group rounded-3xl overflow-hidden border shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer ${t.card} ${t.border}`}>
    <div className="relative aspect-[4/5] overflow-hidden">
      <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      <CountdownPill date={event.date} time={event.time} />
    </div>

    <div className="p-4">
      <div className={`flex items-center gap-2 mb-2 ${t.text}`}>
        <MapPin size={18} />
        <span className="text-sm">{event.venue ?? event.location}</span>
      </div>

      <h3 className="font-bold text-lg leading-snug mb-4 line-clamp-2">{event.title}</h3>

      <div className="flex items-center justify-between gap-2">
        <div className={`flex items-center gap-2 min-w-0 rounded-full pr-3 ${t.field}`}>
          <div className="w-8 h-8 rounded-full bg-yellow-400 text-black text-xs font-bold flex items-center justify-center flex-shrink-0">
            {event.organization.charAt(0)}
          </div>
          <span className="text-xs font-semibold truncate">{event.organization}</span>
        </div>

        <div className={`flex items-center gap-1.5 text-sm flex-shrink-0 ${t.muted}`}>
          <Tag size={16} />
          <span>From RWF {formatPrice(event.price)}</span>
        </div>
      </div>
    </div>
  </div>
);

const ActiveEventCard: React.FC<{ t: Theme; event: EventItem }> = ({ t, event }) => {
  const mounted = useMounted();
  return (
    <div className={`flex items-center gap-3 p-3 rounded-2xl border shadow-sm transition-all hover:border-yellow-400 cursor-pointer ${t.card} ${t.border}`}>
      <img src={event.image} alt={event.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className={`flex items-center gap-1 text-[11px] mb-0.5 ${t.muted}`}>
          <MapPin size={11} /> <span className="truncate">{event.venue ?? event.location}</span>
        </div>
        <h4 className="font-bold text-sm truncate mb-1">{event.title}</h4>
        <div className="flex justify-between items-center gap-2 text-xs">
          <span className="text-yellow-500 font-bold whitespace-nowrap">From RWF {formatPrice(event.price)}</span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] whitespace-nowrap ${t.field} ${t.muted}`}>
            {formatDateLabel(event.date, mounted)}
          </span>
        </div>
      </div>
    </div>
  );
};

const CheckoutPanel: React.FC<{ t: Theme }> = ({ t }) => (
  <>
    <div className={`flex border-b ${t.border}`}>
      <button className={`flex-1 py-3 text-xs font-bold cursor-pointer ${t.field}`}>MY TICKETS (1)</button>
      <button className={`flex-1 py-3 text-xs font-bold border-l cursor-pointer hover:text-yellow-400 ${t.border} ${t.muted}`}>HISTORY (0)</button>
    </div>

    <div className={`p-2 text-center text-sm font-bold border-b ${t.border} ${t.field}`}>
      Checkout
    </div>

    <div className="bg-yellow-100 text-black text-xs p-2 m-2 rounded-lg flex justify-between items-start">
      <span>Add 3 more tickets with min value of 5k each, to qualify for a 5% Discount. <a href="#" className="underline font-bold cursor-pointer">Read more</a></span>
      <X size={14} className="cursor-pointer flex-shrink-0" />
    </div>

    <div className={`p-3 border-b ${t.border} ${t.field}`}>
      <div className="flex justify-between items-start mb-2">
        <div className="font-bold text-sm">
          <div>Tech Summit 2026</div>
          <div className={`text-xs font-normal ${t.muted}`}>Kigali Convention Center</div>
        </div>
        <button aria-label="Remove ticket" className={`cursor-pointer hover:text-red-500 ${t.muted}`}><X size={16} /></button>
      </div>

      <div className="flex justify-between items-center mb-3">
        <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${t.dark ? 'bg-[#333] text-white' : 'bg-gray-200 text-black'}`}>VIP Ticket</span>
        <span className={`font-bold px-2 py-0.5 rounded text-sm ${t.dark ? 'bg-gray-600 text-white' : 'bg-gray-300 text-black'}`}>50,000 RWF</span>
      </div>

      <div className={`text-[10px] mb-2 ${t.muted}`}>25/11/2026 14:30</div>

      <div className={`border rounded-lg flex items-center px-2 py-1 focus-within:border-yellow-400 transition-colors ${t.panel} ${t.border}`}>
        <input type="text" placeholder="Qty" className="bg-transparent w-full outline-none text-sm" defaultValue="1" />
      </div>
    </div>

    <div className={`mt-auto p-4 border-t ${t.border}`}>
      <button className="w-full bg-yellow-400 text-black font-bold py-2 rounded-lg hover:bg-yellow-300 transition-colors cursor-pointer">
        PAY 50,000 RWF
      </button>
      <div className={`text-xs text-center mt-2 ${t.muted}`}>
        Min purchase is 1 ticket
      </div>
    </div>
  </>
);

export default GuratikeEventInterface;
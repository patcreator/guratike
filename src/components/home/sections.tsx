"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  GraduationCap,
  Landmark,
  LayoutGrid,
  MapPin,
  Music,
  Smile,
  Ticket,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { CategoryItem, EventItem } from "@/lib/events/types";
import { cn } from "@/lib/format";

export const BRAND = "#F7931E";

// ---------- helpers ----------
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const badge = (dateKey: string) => {
  const [, m, d] = dateKey.split("-").map(Number);
  return { month: MONTHS[m - 1], day: d };
};
const timeLabel = (startsAt: number) =>
  new Date(startsAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Kigali",
  });
const priceLabel = (p: number | null) =>
  p == null ? "" : `From RWF ${p >= 1000 && p % 1000 === 0 ? `${p / 1000}K` : p.toLocaleString("en-US")}`;
const pad = (n: number) => n.toString().padStart(2, "0");

// ---------- Countdown ----------
// null on the server and on the first client render, so both produce the same HTML
function useCountdown(startsAt: number) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return { ended: false, d: 0, h: "--", m: "--", s: "--" };

  const diff = Math.max(0, Math.floor((startsAt - now) / 1000));
  return {
    ended: startsAt <= now,
    d: Math.floor(diff / 86400),
    h: pad(Math.floor((diff % 86400) / 3600)),
    m: pad(Math.floor((diff % 3600) / 60)),
    s: pad(diff % 60),
  };
}

function Seg({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center leading-tight">
      <span className="text-sm font-bold tabular-nums">{value}</span>
      <span className="text-[9px] text-gray-300">{label}</span>
    </div>
  );
}
const Sep = () => <span className="-mt-2.5 text-sm font-bold">:</span>;

function CountdownPill({ startsAt }: { startsAt: number }) {
  const { ended, d, h, m, s } = useCountdown(startsAt);

  if (ended) {
    return (
      <div className="absolute bottom-2 left-2 z-10 flex items-center gap-2 rounded-lg bg-black/75 px-2.5 py-1.5 text-white backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-gray-500" />
        <span className="text-xs font-bold">Ended</span>
      </div>
    );
  }

  return (
    <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5 rounded-lg bg-black/75 px-2.5 py-1 text-white backdrop-blur-sm">
      <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
      {d > 0 && (
        <>
          <Seg value={d} label="Days" />
          <Sep />
        </>
      )}
      <Seg value={h} label="Hrs" />
      <Sep />
      <Seg value={m} label="Min" />
      <Sep />
      <Seg value={s} label="Sec" />
    </div>
  );
}

// ---------- Slim banner (small strip, not a big hero) ----------
export function SlimBanner() {
  return (
    <section className="relative overflow-hidden bg-black text-white">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 40% 140% at 80% 0%, rgba(255,150,40,0.55), transparent 65%)," +
            "linear-gradient(90deg, #000 0%, #120a05 100%)",
        }}
      />
      <div
        className="absolute -left-24 -top-10 hidden h-32 w-48 rounded-full border-[10px] opacity-90 md:block"
        style={{ borderColor: BRAND }}
      />
      <div className="relative mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-6 py-4 md:py-5 lg:px-16">
        <div>
          <h1 className="text-xl font-extrabold leading-tight md:text-3xl">
            Buy Tickets Online with <span style={{ color: BRAND }}>Guratike</span>
          </h1>
          <p className="mt-0.5 text-xs font-medium text-gray-300 md:text-sm">
            Concerts, Events, Shows and More in Rwanda. Fast. Secure. Reliable.
          </p>
        </div>
        <Link
          href="/events"
          style={{ background: BRAND }}
          className="hidden shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-black hover:brightness-110 sm:inline-flex"
        >
          <Ticket size={16} /> Explore Events <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

// ---------- Category chips (compact, one scrollable row) ----------
const TILE_ICONS: Record<string, LucideIcon> = {
  concerts: Music,
  concert: Music,
  music: Music,
  shows: Smile,
  sports: Trophy,
  events: CalendarCheck,
  conferences: Users,
  theatre: Landmark,
  education: GraduationCap,
};

export function CategoryTiles({
  categories,
  selected,
  onSelect,
}: {
  categories: CategoryItem[];
  selected: string;
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {categories.slice(0, 8).map((c) => {
        const slug = c.slug; // GUESS: CategoryItem.slug
        const active = selected === slug;
        const Icon = TILE_ICONS[slug] ?? LayoutGrid;
        return (
          <button
            key={slug}
            type="button"
            onClick={() => onSelect(active ? "" : slug)}
            style={active ? { background: BRAND, borderColor: BRAND } : undefined}
            className={cn(
              "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              active
                ? "text-black"
                : "border-gray-200 bg-white text-gray-800 hover:border-[#F7931E] dark:border-white/10 dark:bg-white/5 dark:text-gray-200",
            )}
          >
            <Icon size={16} color={active ? "#000" : BRAND} />
            {c.name} {/* GUESS: CategoryItem.name */}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Section heading ----------
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-extrabold">{title}</h2>
          <div className="mt-1 h-1 w-8 rounded-full" style={{ background: BRAND }} />
        </div>
        <Link
          href="/events"
          className="flex items-center gap-1.5 text-sm font-bold hover:underline"
          style={{ color: BRAND }}
        >
          View All <ArrowRight size={16} />
        </Link>
      </div>
      {children}
    </section>
  );
}

// ---------- Event image with built-in fallback ----------
function EventImage({ src, alt, ended }: { src?: string | null; alt: string; ended: boolean }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(247,147,30,0.9), transparent 55%)," +
            "linear-gradient(135deg, #1a0d05, #000)",
        }}
        role="img"
        aria-label={alt}
      >
        <Ticket size={36} color="#fff" strokeWidth={1.5} className="opacity-80" />
      </div>
    );
  }

  return (
    <img
      src={src} // GUESS: EventItem.image
      alt={alt}
      onError={() => setFailed(true)}
      className={cn(
        "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
        ended && "grayscale",
      )}
    />
  );
}

// ---------- Event card (compact, with countdown) ----------
export function FeaturedCard({
  event,
  mounted,
  onSelect,
}: {
  event: EventItem;
  mounted: boolean;
  onSelect: (e: EventItem) => void;
}) {
  const ended = mounted && event.startsAt <= Date.now();
  const b = badge(event.dateKey);
  return (
    <div
      // Ended events still open the details modal (the modal itself blocks buying)
      onClick={() => onSelect(event)}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-xl bg-[#FBF3EA] shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl dark:bg-[#1a1816]",
        ended && "opacity-80",
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <EventImage src={event.image} alt={event.title} ended={ended} />
        <div
          className="absolute left-2 top-2 rounded-lg px-2 py-1 text-center leading-none text-white"
          style={{ background: ended ? "#6b7280" : BRAND }}
        >
          <div className="text-[10px] font-bold">{b.month}</div>
          <div className="text-xl font-extrabold">{b.day}</div>
        </div>
        {event.featured && !ended && (
          <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
            Featured
          </span>
        )}
        <CountdownPill startsAt={event.startsAt} />
      </div>

      <div className="p-3">
        <h3 className="line-clamp-1 text-sm font-bold leading-snug">{event.title}</h3>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <MapPin size={13} />
          <span className="truncate">{event.venue || event.city}</span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5 text-xs">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock size={13} style={{ color: ended ? "#6b7280" : BRAND }} /> {timeLabel(event.startsAt)}
            </span>
            {!ended && (
              <span className="text-[11px] text-gray-500 dark:text-gray-400">{priceLabel(event.price)}</span>
            )}
          </div>
          <button
            type="button"
            style={ended ? undefined : { background: BRAND }}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:brightness-110",
              ended ? "bg-gray-400/40 text-gray-600 dark:text-gray-300" : "text-black",
            )}
          >
            {ended ? (
              <>
                View details <ArrowRight size={13} />
              </>
            ) : (
              <>
                Get Tickets <ArrowRight size={13} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
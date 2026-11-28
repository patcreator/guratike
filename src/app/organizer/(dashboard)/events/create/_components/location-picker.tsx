"use client";

import { Crosshair, Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import type { LocationForm } from "@/lib/organizer/event-schema";
import { Field, FieldError, inputCls } from "./field";

const PinMap = dynamic(() => import("./pin-map"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-surface-2" />,
});

type Place = { label: string; venue: string; address: string; city: string; country: string; lat: number; lon: number };

export function LocationPicker({
  value,
  onChange,
  error,
}: {
  value: LocationForm;
  onChange: (v: LocationForm) => void;
  error?: string;
}) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  });

  useEffect(() => {
    if (q.trim().length < 3) {
      setResults([]);
      return;
    }
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      setBusy(true);
      setOpen(true);
      try {
        const r = await fetch(`/api/geo?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal });
        const j = await r.json();
        setResults(j.results ?? []);
      } catch {
        /* aborted or offline */
      } finally {
        setBusy(false);
      }
    }, 350);
    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [q]);

  function choose(p: Place) {
    onChange({ venue: p.venue, address: p.address, city: p.city, country: p.country, latitude: p.lat, longitude: p.lon });
    setQ("");
    setOpen(false);
  }

  async function pick(lat: number, lon: number) {
    onChange({ ...latest.current, latitude: lat, longitude: lon });
    try {
      const r = await fetch(`/api/geo?lat=${lat}&lon=${lon}`);
      const p: Place | undefined = (await r.json()).results?.[0];
      if (p) {
        const cur = latest.current;
        onChange({
          ...cur,
          latitude: lat,
          longitude: lon,
          address: p.address || cur.address,
          city: p.city || cur.city,
          country: p.country || cur.country,
          venue: cur.venue || p.venue,
        });
      }
    } catch {
      /* keep the coordinates even if the address lookup fails */
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm font-medium">{t("ev.location")}</p>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={t("ev.locationSearch")}
          className={`${inputCls} pl-9`}
        />
        {open && q.trim().length >= 3 && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
              {busy && <li className="px-3 py-2 text-sm text-muted">{t("ev.searching")}</li>}
              {!busy && results.length === 0 && <li className="px-3 py-2 text-sm text-muted">{t("ev.noResults")}</li>}
              {results.map((p, i) => (
                <li key={i}>
                  <button type="button" onClick={() => choose(p)} className="w-full px-3 py-2 text-left text-sm hover:bg-surface-2">
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <PinMap lat={value.latitude} lon={value.longitude} onPick={pick} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          {value.latitude != null && value.longitude != null
            ? `${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)}`
            : t("ev.locationDrag")}
        </p>
        <button
          type="button"
          onClick={() =>
            navigator.geolocation?.getCurrentPosition((pos) => pick(pos.coords.latitude, pos.coords.longitude))
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs hover:border-accent"
        >
          <Crosshair className="size-3.5" /> {t("ev.locationMine")}
        </button>
      </div>

      <Field label={t("ev.venueName")}>
        <input
          value={value.venue}
          onChange={(e) => onChange({ ...value, venue: e.target.value })}
          className={inputCls}
          maxLength={190}
        />
      </Field>
      {value.address && <p className="text-xs text-muted">{[value.address, value.city, value.country].filter(Boolean).join(", ")}</p>}
      <FieldError error={error} />
    </div>
  );
}
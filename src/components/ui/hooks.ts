"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pad } from "@/lib/events/date-helpers";

const subscribe = () => () => {};

/** false on the server and during hydration, true afterwards. Avoids server/client mismatches. */
export const useMounted = () =>
  useSyncExternalStore(subscribe, () => true, () => false);

/** Open/close state that also closes on outside click and Escape. */
export function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return { open, setOpen, ref };
}

export function useCountdown(target: number) {
  // null on the server and on the first client render, so both produce the same HTML
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return { ended: false, d: 0, h: "--", m: "--", s: "--" };

  const diff = Math.max(0, Math.floor((target - now) / 1000));
  return {
    ended: target <= now,
    d: Math.floor(diff / 86400),
    h: pad(Math.floor((diff % 86400) / 3600)),
    m: pad(Math.floor((diff % 3600) / 60)),
    s: pad(diff % 60),
  };
}
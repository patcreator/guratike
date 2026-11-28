"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Heart, Share2 } from "lucide-react";

const KEY = "guratike-saved";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};
const readServer = () => "[]";

const btn =
  "grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] transition hover:border-yellow-400";

export function EventActions({
  slug,
  title,
  path,
}: {
  slug: string;
  title: string;
  path: string;
}) {
  const raw = useSyncExternalStore(subscribe, read, readServer);
  const [copied, setCopied] = useState(false);

  let list: string[] = [];
  try {
    list = JSON.parse(raw);
  } catch {}
  const saved = list.includes(slug);

  function toggleSave() {
    const next = saved ? list.filter((s) => s !== slug) : [...list, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  }

  async function share() {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggleSave}
        aria-pressed={saved}
        aria-label={saved ? "Remove from saved" : "Save event"}
        className={btn}
      >
        <Heart
          size={20}
          className={saved ? "fill-yellow-400 text-yellow-400" : ""}
        />
      </button>
      <button type="button" onClick={share} aria-label="Share event" className={btn}>
        {copied ? <Check size={20} className="text-yellow-400" /> : <Share2 size={20} />}
      </button>
    </div>
  );
}
"use client";

import { Check, Languages, Moon, Sun } from "lucide-react";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { LOCALES, LOCALE_LABEL } from "@/lib/i18n/config";
import { setLocale, setTheme } from "@/app/organizer/(dashboard)/actions";
import { useI18n } from "@/lib/i18n/provider";

const btn =
  "rounded-full border border-line bg-surface p-2.5 text-muted transition-colors hover:text-fg disabled:opacity-60";

export function ThemeToggle() {
  const { theme, t } = useI18n();
  const [pending, start] = useTransition();

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    // instant feedback; the server action then persists the cookie
    document.querySelector("[data-theme]")?.setAttribute("data-theme", next);
    start(() => setTheme(next));
  }

  const label = theme === "dark" ? t("top.switchToLight") : t("top.switchToDark");
  return (
    <button onClick={toggle} disabled={pending} className={btn} aria-label={label} title={label}>
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

export function LangMenu() {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={pending}
        className={cn(btn, "flex items-center gap-1.5")}
        aria-label={t("top.language")}
        title={t("top.language")}
      >
        <Languages className="size-5" />
        <span className="hidden text-xs font-semibold uppercase lg:inline">{locale}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <ul className="absolute right-0 z-50 mt-2 w-44 rounded-xl border border-line bg-surface p-1 shadow-xl">
            {LOCALES.map((l) => (
              <li key={l}>
                <button
                  onClick={() => {
                    setOpen(false);
                    start(() => setLocale(l));
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-surface-2"
                >
                  {LOCALE_LABEL[l]}
                  {l === locale && <Check className="size-4 text-accent" />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
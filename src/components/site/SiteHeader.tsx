"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Download, Flag, Languages, Menu, Moon, Plus, Rss, Sun, Ticket } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { MenuSection, Offcanvas } from "@/components/ui/Offcanvas";
import { OptionRow, Popover } from "@/components/ui/Popover";
import { T } from "@/components/ui/theme";
import { APPS, COUNTRIES } from "@/lib/events/constants";
import type { CodeLabel } from "@/lib/events/types";
import { cn } from "@/lib/format";
import { languageNames, normaliseLang, t, type Lang } from "@/lib/i18n";
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";
const LANGS = Object.keys(languageNames) as Lang[];

const ghostBtn = cn(
  "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors",
  T.text,
  T.hover,
);

const navLink = (active: boolean, mobile = false) =>
  cn(
    "flex items-center rounded-lg font-semibold transition-colors",
    mobile ? "gap-3 px-3 py-2.5 text-sm" : "gap-1.5 px-3 py-1.5 text-sm",
    active ? cn("bg-yellow-400/10", T.primaryText) : cn(T.text, T.hover),
  );

function Logo() {
  return (
    <Link
      href="/"
      aria-label="GURATIKE - home"
      className="shrink-0 flex items-center"
    >
      {/* Light theme */}
      <Image
        src="/logo-transparent-dark.png"
        alt="GURATIKE.rw"
        width={180}
        height={48}
        priority
        className="h-9 w-auto object-contain dark:hidden"
      />

      {/* Dark theme */}
      <Image
        src="/logo-transparent-light.png"
        alt="GURATIKE.rw"
        width={180}
        height={48}
        priority
        className="hidden h-9 w-auto object-contain dark:block"
      />
    </Link>
  );
}

function ThemeToggle({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Toggle theme"
      className={cn("cursor-pointer rounded-full p-2 transition-colors", T.muted, T.hover)}
    >
      <Sun size={18} className="hidden dark:block" />
      <Moon size={18} className="dark:hidden" />
    </button>
  );
}

export function SiteHeader({
  allowModeSwitch = true,
  showNews = true,
}: {
  allowModeSwitch?: boolean;
  showNews?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded, isSignedIn } = useUser();
  const lang = normaliseLang(searchParams.get("lang"));

  const [country, setCountry] = useState<CodeLabel>(COUNTRIES[0]); // UI only
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const href = (path: string) => (lang === "en" ? path : `${path}?lang=${lang}`);

  const setLang = (value: Lang) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("lang", value);
    router.push(`${pathname}?${params.toString()}`);
  };

  // Same storage key and classes as the inline script in app/layout.tsx, so the choice persists.
  const toggleMode = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    localStorage.setItem("sinza-mode", next ? "dark" : "light");
    root.classList.toggle("dark", next);
    root.classList.toggle("light", !next);
  };

  const eventsActive = pathname === "/" || pathname.startsWith("/events");
  const feedsActive = pathname.startsWith("/news");

  return (
    <>
      <header className={cn("sticky top-0 z-50 h-14 border-b", T.header, T.border)}>
        {/* Desktop */}
        <div className="hidden h-full items-center gap-2 px-4 lg:flex">
          <Logo />

          <nav className="ml-4 flex items-center gap-1">
            <Link href={href("/events")} className={navLink(eventsActive)}>
              <Ticket size={16} /> <span className="ml-1.5">{t(lang, "nav.events")}</span>
            </Link>
            {showNews && (
              <Link href={href("/news")} className={navLink(feedsActive)}>
                <Rss size={16} /> <span className="ml-1.5">{t(lang, "nav.feeds")}</span>
              </Link>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Popover
              ariaLabel={t(lang, "nav.language")}
              buttonClass={ghostBtn}
              panelClass="w-48"
              align="right"
              label={<><Languages size={16} />{lang.toUpperCase()}</>}
            >
              {(close) =>
                LANGS.map((l) => (
                  <OptionRow key={l} selected={lang === l} onClick={() => { setLang(l); close(); }}>
                    {languageNames[l]}
                  </OptionRow>
                ))
              }
            </Popover>

            <Popover
              ariaLabel={t(lang, "nav.country")}
              buttonClass={ghostBtn}
              panelClass="w-48"
              align="right"
              label={<><Flag size={16} />{country.code}</>}
            >
              {(close) =>
                COUNTRIES.map((c) => (
                  <OptionRow key={c.code} selected={country.code === c.code} onClick={() => { setCountry(c); close(); }}>
                    {c.label}
                  </OptionRow>
                ))
              }
            </Popover>

            <Popover
              ariaLabel={t(lang, "nav.apps")}
              buttonClass={ghostBtn}
              panelClass="w-60"
              align="right"
              label={<><Download size={16} />{t(lang, "nav.apps")}</>}
            >
              {(close) =>
                APPS.map((a) => {
                  const Icon = a.icon;
                  return (
                    <a
                      key={a.label}
                      href={a.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={close}
                      className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors", T.hover)}
                    >
                      <Icon size={18} className={T.muted} />
                      <span className="flex flex-col leading-tight">
                        <span className="text-sm font-semibold">{a.label}</span>
                        <span className={cn("text-[11px]", T.muted)}>{a.hint}</span>
                      </span>
                    </a>
                  );
                })
              }
            </Popover>

            {allowModeSwitch && <ThemeToggle onClick={toggleMode} />}
          </div>
          <Link
                              href={href("/organizer/events/create")}
                              className="flex items-center gap-1.5 rounded-lg bg-yellow-400 px-3 py-1.5 text-xs font-bold text-black transition-colors hover:bg-yellow-300"
                            >
            <Plus size={14} /> {t(lang, "nav.register")}
          </Link>
          {isLoaded && !isSignedIn && (<></>)}
          {isLoaded && isSignedIn && <UserButton />}
        </div>

        {/* Mobile / tablet */}
        <div className="flex h-full items-center gap-2 px-3 lg:hidden">
          <button
            type="button"
            aria-label={t(lang, "nav.menu")}
            onClick={() => setMenuOpen(true)}
            className={cn("cursor-pointer rounded-lg p-2 transition-colors", T.text, T.hover)}
          >
            <Menu size={22} />
          </button>
          <Logo />
          <div className="ml-auto">{allowModeSwitch && <ThemeToggle onClick={toggleMode} />}</div>
        </div>
      </header>

      {/* Mobile menu */}
      <Offcanvas open={menuOpen} side="left" title={t(lang, "nav.menu")} onClose={closeMenu}>
        <div className="space-y-6">
          <Link
            href={href("/organizer/events/create")}
            onClick={closeMenu}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-bold text-black transition-colors hover:bg-yellow-300"
          >
            <Plus size={16} /> {t(lang, "nav.register")}
          </Link>

          <div className="space-y-1">
            <Link href={href("/events")} onClick={closeMenu} className={navLink(eventsActive, true)}>
              <Ticket size={18} /> {t(lang, "nav.events")}
            </Link>
            {showNews && (
              <Link href={href("/news")} onClick={closeMenu} className={navLink(feedsActive, true)}>
                <Rss size={18} /> {t(lang, "nav.feeds")}
              </Link>
            )}
          </div>

          <MenuSection title={t(lang, "nav.language")} icon={<Languages size={14} />}>
            <div className="flex flex-wrap gap-2">
              {LANGS.map((l) => (
                <Chip key={l} active={lang === l} onClick={() => setLang(l)}>
                  {languageNames[l]}
                </Chip>
              ))}
            </div>
          </MenuSection>

          <MenuSection title={t(lang, "nav.country")} icon={<Flag size={14} />}>
            <div className="flex flex-wrap gap-2">
              {COUNTRIES.map((c) => (
                <Chip key={c.code} active={country.code === c.code} onClick={() => setCountry(c)}>
                  {c.label}
                </Chip>
              ))}
            </div>
          </MenuSection>

          <MenuSection title={t(lang, "nav.apps")} icon={<Download size={14} />}>
            <div className="space-y-1">
              {APPS.map((a) => {
                const Icon = a.icon;
                return (
                  <a key={a.label} href={a.url} target="_blank" rel="noopener noreferrer" className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors", T.hover)}>
                    <Icon size={18} className={T.muted} />
                    <span className="flex flex-col leading-tight">
                      <span className="text-sm font-semibold">{a.label}</span>
                      <span className={cn("text-[11px]", T.muted)}>{a.hint}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </MenuSection>

          {allowModeSwitch && (
            <button
              type="button"
              onClick={toggleMode}
              className={cn("flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors", T.border, T.hover)}
            >
              <Sun size={18} className="hidden dark:block" />
              <Moon size={18} className="dark:hidden" />
              <span className="hidden dark:inline">{t(lang, "nav.lightMode")}</span>
              <span className="dark:hidden">{t(lang, "nav.darkMode")}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={cn("cursor-pointer rounded-lg border px-3 py-2 text-xs font-bold uppercase transition-colors", T.border, T.text, T.hover)}>
              {t(lang, "nav.login")}
            </button>
            <button type="button" className="cursor-pointer rounded-lg border border-yellow-400 px-3 py-2 text-xs font-bold uppercase text-yellow-500 transition-colors hover:bg-yellow-400/10">
              {t(lang, "nav.signup")}
            </button>
          </div>
        </div>
      </Offcanvas>
    </>
  );
}
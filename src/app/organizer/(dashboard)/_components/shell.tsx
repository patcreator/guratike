"use client";

import { useClerk } from "@clerk/nextjs";
import {
  Bell,
  ChevronDown,
  Ellipsis,
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import { NAV, NAV_SECTIONS, activeHref } from "./nav";
import { LangMenu, ThemeToggle } from "./top-controls";

const KEY = "organizer:sidebar-collapsed";
type Org = { name: string; username: string };

function Avatar({ src, name, size = 36 }: { src: string | null; name: string; size?: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="flex items-center justify-center rounded-full bg-accent-soft font-semibold text-accent"
      style={{ width: size, height: size }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function Brand({ collapsed }: { collapsed: boolean }) {
  const { t } = useI18n();
  return (
    <div className="flex h-16 items-center gap-3 px-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-lg font-bold text-accent-fg shadow-lg shadow-accent/30">
        G
      </span>
      {!collapsed && (
        <div className="leading-tight">
          <p className="font-semibold">Guratike</p>
          <p className="text-xs text-muted">{t("brand.sub")}</p>
        </div>
      )}
    </div>
  );
}

function SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const current = activeHref(pathname);

  return (
    <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
      {NAV_SECTIONS.map((section) => (
        <div key={section.title} className="space-y-1">
          {collapsed ? (
            <div className="mx-3 mb-2 border-t border-line" />
          ) : (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {t(section.title)}
            </p>
          )}
          {section.items.map((item) => {
            const active = item.href === current;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? t(item.label) : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-accent font-medium text-accent-fg shadow-md shadow-accent/25"
                    : "text-muted hover:bg-surface-2 hover:text-fg",
                  collapsed && "justify-center",
                )}
              >
                <Icon className="size-5 shrink-0" />
                {!collapsed && <span className="truncate">{t(item.label)}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function Breadcrumbs() {
  const pathname = usePathname();
  const { t } = useI18n();
  const parts = pathname.split("/").filter(Boolean).slice(1);

  const crumbs = parts.length
    ? parts.map((p, i) => {
        const href = "/organizer/" + parts.slice(0, i + 1).join("/");
        const item = NAV.find((n) => n.href === href);
        return item ? t(item.label) : p.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
      })
    : [t("nav.analytics")];

  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <Link href="/organizer" className="hover:text-fg">
        {t("top.home")}
      </Link>
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-2">
          <span className="opacity-50">/</span>
          <span className={i === crumbs.length - 1 ? "text-fg" : ""}>{c}</span>
        </span>
      ))}
    </div>
  );
}

function UserMenu({ org, imageUrl }: { org: Org; imageUrl: string | null }) {
  const [open, setOpen] = useState(false);
  const { signOut } = useClerk();
  const { t } = useI18n();
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 rounded-full">
        <Avatar src={imageUrl} name={org.name} />
        <ChevronDown className="size-4 text-muted" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-line bg-surface p-1 shadow-xl">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-medium">{org.name}</p>
              <p className="truncate text-xs text-muted">@{org.username}</p>
            </div>
            <Link
              href={`/organizers/${org.username}`}
              target="_blank"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-2"
            >
              <ExternalLink className="size-4" /> {t("top.publicProfile")}
            </Link>
            <button
              onClick={() => signOut({ redirectUrl: "/organizer/login" })}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-surface-2"
            >
              <LogOut className="size-4" /> {t("top.logout")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Shell({
  org,
  imageUrl,
  children,
}: {
  org: Org;
  imageUrl: string | null;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  useEffect(() => setCollapsed(localStorage.getItem(KEY) === "1"), []);
  useEffect(() => setDrawer(false), [pathname]);

  function toggleCollapsed() {
    const next = !collapsed;
    localStorage.setItem(KEY, next ? "1" : "0");
    setCollapsed(next);
  }

  const current = activeHref(pathname);
  const bottom = ["/organizer", "/organizer/events", "/organizer/events/create", "/organizer/orders"].map(
    (h) => NAV.find((n) => n.href === h)!,
  );

  return (
    <div className="flex min-h-screen bg-bg text-fg">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 md:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <Brand collapsed={collapsed} />
        <SidebarNav collapsed={collapsed} />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-surface">
            <div className="flex items-center justify-between pr-3">
              <Brand collapsed={false} />
              <button onClick={() => setDrawer(false)} className="rounded-lg p-2 text-muted">
                <X className="size-5" />
              </button>
            </div>
            <SidebarNav collapsed={false} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur">
          <button
            onClick={() => setDrawer(true)}
            className="rounded-lg border border-line p-2 text-muted md:hidden"
            aria-label={t("top.openMenu")}
          >
            <Menu className="size-5" />
          </button>
          <button
            onClick={toggleCollapsed}
            className="hidden rounded-lg border border-line p-2 text-muted hover:text-fg md:inline-flex"
            aria-label={t("top.toggleSidebar")}
          >
            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </button>

          {/* GET form: works without JS, lands on /organizer/events?q=... */}
          <form action="/organizer/events" className="relative hidden w-full max-w-xs lg:block">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              placeholder={t("top.search")}
              className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted focus:border-accent"
            />
          </form>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Link
              href="/organizer/events/create"
              className="hidden items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg shadow-md shadow-accent/30 hover:opacity-90 sm:inline-flex"
            >
              <Plus className="size-4" /> {t("top.addEvent")}
            </Link>
            <LangMenu />
            <ThemeToggle />
            <button
              className="rounded-full border border-line bg-surface p-2.5 text-muted hover:text-fg"
              aria-label={t("top.notifications")}
            >
              <Bell className="size-5" />
            </button>
            <UserMenu org={org} imageUrl={imageUrl} />
          </div>
        </header>

        <main className="flex-1 space-y-4 p-4 pb-24 md:p-6 md:pb-6">
          <Breadcrumbs />
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface md:hidden">
        {bottom.map((item) => {
          const Icon = item.icon;
          const active = item.href === current;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px]",
                active ? "text-accent" : "text-muted",
              )}
            >
              <Icon className="size-5" />
              {item.label === "nav.createEvent" ? t("nav.create") : t(item.label)}
            </Link>
          );
        })}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-muted">
          <Ellipsis className="size-5" />
          {t("nav.more")}
        </button>
      </nav>
    </div>
  );
}
import {
  CalendarDays,
  CircleUserRound,
  CirclePlus,
  Gauge,
  KeyRound,
  ReceiptText,
  ScrollText,
  ShoppingCart,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Key } from "@/lib/i18n/dictionaries";

export type NavItem = { href: string; label: Key; icon: LucideIcon };

export const NAV_SECTIONS: { title: Key; items: NavItem[] }[] = [
  {
    title: "nav.section.manage",
    items: [
      { href: "/organizer", label: "nav.analytics", icon: Gauge },
      { href: "/organizer/events", label: "nav.events", icon: CalendarDays },
      { href: "/organizer/events/create", label: "nav.createEvent", icon: CirclePlus },
    ],
  },
  {
    title: "nav.section.sales",
    items: [
      { href: "/organizer/orders", label: "nav.orders", icon: ShoppingCart },
      { href: "/organizer/customers", label: "nav.customers", icon: ScrollText },
      { href: "/organizer/transactions", label: "nav.transactions", icon: ReceiptText },
    ],
  },
  {
    title: "nav.section.workspace",
    items: [
      { href: "/organizer/members", label: "nav.members", icon: Users },
      { href: "/organizer/roles", label: "nav.roles", icon: KeyRound },
    ],
  },
];

export const NAV: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

/** The most specific nav href that matches the path wins. */
export function activeHref(pathname: string) {
  const matches = NAV.filter((n) => pathname === n.href || pathname.startsWith(n.href + "/"));
  return matches.sort((a, b) => b.href.length - a.href.length)[0]?.href ?? null;
}
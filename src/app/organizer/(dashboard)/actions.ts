"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { LOCALES, LOCALE_COOKIE, THEMES, THEME_COOKIE } from "../../../lib/i18n/config";

const YEAR = 60 * 60 * 24 * 365;

export async function setLocale(locale: string) {
  if (!(LOCALES as readonly string[]).includes(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  revalidatePath("/organizer", "layout");
}

export async function setTheme(theme: string) {
  if (!(THEMES as readonly string[]).includes(theme)) return;
  (await cookies()).set(THEME_COOKIE, theme, { path: "/", maxAge: YEAR, sameSite: "lax" });
  revalidatePath("/organizer", "layout");
}
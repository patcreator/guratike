import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  DEFAULT_THEME,
  LOCALES,
  LOCALE_COOKIE,
  THEMES,
  THEME_COOKIE,
  type Locale,
  type Theme,
} from "./config";
import type { Key } from "./dictionaries";
import { translate, type Vars } from "./translate";

export async function getPrefs() {
  const jar = await cookies();
  const l = jar.get(LOCALE_COOKIE)?.value ?? "";
  const th = jar.get(THEME_COOKIE)?.value ?? "";
  const locale = (LOCALES as readonly string[]).includes(l) ? (l as Locale) : DEFAULT_LOCALE;
  const theme = (THEMES as readonly string[]).includes(th) ? (th as Theme) : DEFAULT_THEME;
  return { locale, theme };
}

/** For server components: const { t, locale } = await getT(); */
export async function getT() {
  const { locale, theme } = await getPrefs();
  return { locale, theme, t: (key: Key, vars?: Vars) => translate(locale, key, vars) };
}
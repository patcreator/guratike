"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import type { Locale, Theme } from "./config";
import type { Key } from "./dictionaries";
import { translate, type Vars } from "./translate";

type Ctx = { locale: Locale; theme: Theme; t: (key: Key, vars?: Vars) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({
  locale,
  theme,
  children,
}: {
  locale: Locale;
  theme: Theme;
  children: React.ReactNode;
}) {
  const value = useMemo<Ctx>(
    () => ({ locale, theme, t: (key, vars) => translate(locale, key, vars) }),
    [locale, theme],
  );
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
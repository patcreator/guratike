export const LOCALES = ["en", "rw", "fr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "locale";
export const LOCALE_LABEL: Record<Locale, string> = { en: "English", rw: "Kinyarwanda", fr: "Français" };
export const INTL: Record<Locale, string> = { en: "en-GB", rw: "rw", fr: "fr-FR" };

export const THEMES = ["dark", "light"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "dark";
export const THEME_COOKIE = "theme";
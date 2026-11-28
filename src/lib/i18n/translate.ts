import type { Locale } from "./config";
import { dictionaries, type Key } from "./dictionaries";

export type Vars = Record<string, string | number>;

export function translate(locale: Locale, key: Key, vars?: Vars) {
  let s: string = dictionaries[locale][key] ?? dictionaries.en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
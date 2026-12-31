// Interface language. Picked once at load: ?lang=, then the one chosen before (kept in localStorage),
// then the browser's languages, then English. Switching reloads the page, so nothing has to follow a
// language change at runtime (the map builds its popups as plain HTML).
import { en, type Dict, type Key } from "./i18n/en.ts";
import { it } from "./i18n/it.ts";

export const LANGS = {
  en: "English",
  it: "Italiano",
} as const;
export type Lang = keyof typeof LANGS;
const DICTS: Record<Lang, Dict> = { en, it };
const STORE_KEY = "lang";

const isLang = (s: string | null | undefined): s is Lang => !!s && Object.hasOwn(LANGS, s);

/**
 * The first known language among the URL's, the stored one and the browser's. A browser language
 * matches a regional variant we have ("pt-BR"), else its base ("ru-RU" counts as ru, "pt-PT" as pt).
 */
export function pickLang(param: string | null, stored: string | null, preferred: readonly string[]): Lang {
  if (isLang(param)) return param;
  if (isLang(stored)) return stored;
  for (const l of preferred) {
    const variant = Object.keys(LANGS).find((k) => k.toLowerCase() === l.toLowerCase());
    if (isLang(variant)) return variant;
    const base = l.slice(0, 2).toLowerCase();
    if (isLang(base)) return base;
  }
  return "en";
}

function detect(): Lang {
  if (typeof location === "undefined") return "en"; // tests and build scripts
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORE_KEY);
  } catch {
    /* private mode */
  }
  const params = new URLSearchParams(location.search);
  const param = params.get("lang");
  // An embed's ?lang= is the embedding site's choice, not the viewer's: it must not change the
  // language the map opens in when they visit it directly.
  if (isLang(param) && param !== stored && !params.has("embed")) remember(param);
  return pickLang(param, stored, navigator.languages ?? [navigator.language]);
}

function remember(l: Lang) {
  try {
    localStorage.setItem(STORE_KEY, l);
  } catch {
    /* private mode: the choice lasts until reload */
  }
}

export const lang: Lang = detect();

/** Writing direction. No supported language reads right to left today. */
export const dirOf = (): "rtl" | "ltr" => "ltr";
export const dir = dirOf();

/** Fills {name} placeholders. */
export function format(template: string, vars?: Record<string, string | number>) {
  return vars ? template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : template;
}

/** The interface string for key in the current language, English when a dictionary lacks it. */
export function t(key: Key, vars?: Record<string, string | number>, l: Lang = lang): string {
  return format(DICTS[l][key] || en[key], vars);
}

/** Remembers the choice and reloads in that language. */
export function setLang(l: Lang) {
  remember(l);
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  location.replace(url.href);
}

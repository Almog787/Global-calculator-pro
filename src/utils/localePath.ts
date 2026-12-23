export const DEFAULT_LANG = 'en' as const;
export const NON_DEFAULT_LANGS = ['he', 'es', 'fr', 'ar', 'ru'] as const;
export const VALID_LANGS = ['en', 'he', 'es', 'fr', 'ar', 'ru'] as const;
export type SupportedLanguage = (typeof VALID_LANGS)[number];

export const BASE_DOMAIN = 'https://globalcalcpro.com';

export function isNonDefaultLanguage(lang: string): lang is (typeof NON_DEFAULT_LANGS)[number] {
  return (NON_DEFAULT_LANGS as readonly string[]).includes(lang);
}

export function extractLangFromPathname(pathname: string): SupportedLanguage {
  const match = pathname.match(/^\/(en|he|es|fr|ar|ru)(\/|$)/);
  if (match && VALID_LANGS.includes(match[1] as SupportedLanguage)) {
    return match[1] as SupportedLanguage;
  }
  return DEFAULT_LANG;
}

export function stripLangPrefix(pathname: string): { lang: SupportedLanguage | null; subPath: string } {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const match = clean.match(/^\/(en|he|es|fr|ar|ru)(\/.*|$)/);
  if (!match) {
    return { lang: null, subPath: clean || '/' };
  }
  const sub = match[2] || '/';
  return {
    lang: match[1] as SupportedLanguage,
    subPath: sub.startsWith('/') ? sub : `/${sub}`,
  };
}

/**
 * Localizes a route path according to canonical URL rules:
 * - English (`en`, default): NO `/en` prefix (`/` for home/all, `/mortgage-calculator`, `/calculators/vat`, etc.)
 * - Non-English (`he`, `es`, `fr`, `ar`, `ru`): `/${lang}/all` for home, `/${lang}/...` for subpages
 */
export function localizePath(lang: string, path: string = '/'): string {
  const safeLang: SupportedLanguage = VALID_LANGS.includes(lang as SupportedLanguage)
    ? (lang as SupportedLanguage)
    : DEFAULT_LANG;

  // Separate query/hash if provided
  const matchSuffix = path.match(/^([^?#]*)(.*)$/);
  const rawPathname = matchSuffix ? matchSuffix[1] : path;
  const suffix = matchSuffix ? matchSuffix[2] : '';

  const { subPath } = stripLangPrefix(rawPathname || '/');
  let normalized = subPath.replace(/\/+$/, '') || '/';
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;

  if (safeLang === DEFAULT_LANG) {
    if (normalized === '/' || normalized === '/all') {
      return `/${suffix}`;
    }
    return `${normalized}${suffix}`;
  }

  if (normalized === '/') {
    return `/${safeLang}/all${suffix}`;
  }
  return `/${safeLang}${normalized}${suffix}`;
}

export function buildFullCanonicalUrl(lang: string, path: string = '/'): string {
  return `${BASE_DOMAIN}${localizePath(lang, path)}`;
}

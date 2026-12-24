/**
 * Single source of truth for SEO routes metadata, language path localization, and JSON-LD schemas.
 */

export interface RouteMetadata {
  path: string;
  lang: 'en' | 'he' | 'es' | 'fr' | 'ar' | 'ru';
  title: string;
  description: string;
  category?: string;
  schemaType?: 'WebApplication' | 'SoftwareApplication' | 'WebPage' | 'AboutPage' | 'ContactPage';
}

export const DEFAULT_LANGUAGE = 'en' as const;
export const NON_DEFAULT_LANGUAGES = ['he', 'es', 'fr', 'ar', 'ru'] as const;
export const SUPPORTED_LANGUAGES = ['en', 'he', 'es', 'fr', 'ar', 'ru'] as const;
export type SupportedLang = typeof SUPPORTED_LANGUAGES[number];

export const STATIC_ROUTES = [
  '/',
  '/all',
  '/widgets',
  '/category/finance',
  '/category/real-estate',
  '/category/health',
  '/category/math',
  '/category/tech',
  '/category/lifestyle',
  '/contact',
  '/privacy-policy',
  '/terms-of-service',
  '/about',
  '/suggest',
] as const;

export function stripLangPrefix(path: string): string {
  if (!path) return '/';
  const cleaned = path.replace(/^\/(en|he|es|fr|ar|ru)(?=\/|$)/, '');
  if (!cleaned || cleaned === '') return '/';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function getLangFromPath(pathname: string): SupportedLang {
  if (!pathname) return DEFAULT_LANGUAGE;
  const match = pathname.match(/^\/(he|es|fr|ar|ru)(?=\/|$)/);
  return match ? (match[1] as SupportedLang) : DEFAULT_LANGUAGE;
}

export function localizePath(path: string, lang: string = DEFAULT_LANGUAGE): string {
  const cleanPath = stripLangPrefix(path);
  const normalizedLang = (SUPPORTED_LANGUAGES as readonly string[]).includes(lang)
    ? lang
    : DEFAULT_LANGUAGE;

  if (normalizedLang === DEFAULT_LANGUAGE) {
    if (cleanPath === '/' || cleanPath === '/all') {
      return '/';
    }
    return cleanPath;
  }

  if (cleanPath === '/' || cleanPath === '/all') {
    return `/${normalizedLang}/all`;
  }
  return `/${normalizedLang}${cleanPath}`;
}

export function buildCanonicalUrl(lang: string, unlocalizedPath: string): string {
  return `https://globalcalcpro.com${localizePath(unlocalizedPath, lang)}`;
}

export function generateStructuredData(
  title: string,
  description: string,
  canonicalUrl: string,
  lang: string,
  type: string = 'WebApplication'
): Record<string, any> {
  const baseSchema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': type,
    name: title,
    description: description,
    url: canonicalUrl,
    inLanguage: lang,
  };

  if (type === 'WebApplication' || type === 'SoftwareApplication') {
    baseSchema.applicationCategory = 'UtilitiesApplication';
    baseSchema.operatingSystem = 'All';
    baseSchema.license = buildCanonicalUrl(lang, '/terms-of-service');
    baseSchema.offers = {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    };
    baseSchema.browserRequirements = 'Requires JavaScript. Requires HTML5.';
  }

  return baseSchema;
}

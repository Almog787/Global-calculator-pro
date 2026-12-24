import { localizePath } from '../lib/seo/routesMetadata';

/**
 * URL normalization and legacy 301-equivalent redirect resolver.
 * Maps legacy URLs (WordPress blog posts, .html extensions, trailing slashes, /en/* prefixed URLs)
 * to their current clean canonical destinations (with English unprefixed at root).
 */

const VALID_LANGS = ['en', 'he', 'es', 'fr', 'ar', 'ru'] as const;
type ValidLang = (typeof VALID_LANGS)[number];

export function getCanonicalRedirect(pathname: string, _currentLang: string = 'en'): string | null {
  if (!pathname || pathname === '/') return null;

  let raw = pathname.trim();

  // Strip .html / .htm extensions; ignore static asset paths
  if (raw.startsWith('/assets/') || raw.startsWith('/images/') || raw.includes('.')) {
    if (raw.endsWith('.html') || raw.endsWith('.htm')) {
      raw = raw.replace(/\.html?$/i, '');
    } else {
      return null;
    }
  }

  // Remove trailing slashes (e.g. /percentage/ -> /percentage)
  while (raw.length > 1 && raw.endsWith('/')) {
    raw = raw.slice(0, -1);
  }

  const parts = raw.split('/').filter(Boolean);
  let lang: ValidLang = 'en';
  let subPathParts = parts;
  let hadLangPrefix = false;

  if (parts.length > 0 && VALID_LANGS.includes(parts[0] as ValidLang)) {
    lang = parts[0] as ValidLang;
    subPathParts = parts.slice(1);
    hadLangPrefix = true;
  }

  const subPath = subPathParts.join('/');
  const subPathLower = subPath.toLowerCase();

  // Legacy WordPress / date-based URLs
  if (raw.includes('/2026/') || raw.startsWith('/2026') || subPath.startsWith('2026/') || subPathLower.includes('insights/')) {
    if (subPathLower.includes('percentage') || subPathLower.includes('mental-math') || subPathLower.includes('happiness-roi')) {
      return localizePath('/percentage-finder', lang);
    }
    if (subPathLower.includes('compound-interest') || subPathLower.includes('savings-illusion') || subPathLower.includes('high-yield')) {
      return localizePath('/compound-interest', lang);
    }
    if (subPathLower.includes('shrinkflation') || subPathLower.includes('iran-negotiations') || subPathLower.includes('inflation')) {
      return localizePath('/calculators/inflation', lang);
    }
    if (subPathLower.includes('tech-as-your-personal-time-machine') || subPathLower.includes('download-time') || subPathLower.includes('time-machine')) {
      return localizePath('/calculators/download-time', lang);
    }
    if (subPathLower.includes('hormuz') || subPathLower.includes('gas-prices') || subPathLower.includes('fuel')) {
      return localizePath('/calculators/fuel-split', lang);
    }
    if (subPathLower.includes('silver-tax') || subPathLower.includes('severance')) {
      return localizePath('/calculators/severance-pay', lang);
    }
    if (subPathLower.includes('wallet-feels-the-squeeze') || subPathLower.includes('finances') || subPathLower.includes('reskilling')) {
      return localizePath('/category/finance', lang);
    }
    return localizePath('/all', lang);
  }

  // Exact legacy single-slug mappings
  const legacyAliases: Record<string, string> = {
    'percentage': '/percentage-finder',
    'percent': '/percentage-finder',
    'percent-finder': '/percentage-finder',
    'percentage-calculator': '/percentage-finder',
    'percentages': '/percentage-finder',
    'mortgage': '/mortgage-calculator',
    'compound': '/compound-interest',
    'interest': '/compound-interest',
    'bmi': '/bmi-calculator',
    'tip': '/tip-calculator',
    'tips': '/tip-calculator',
    'salary': '/salary-calculator',
    'age': '/age-calculator',
    'pension': '/calculators/retirement-planner',
    'pension-calculator': '/calculators/retirement-planner',
    'retirement': '/calculators/retirement-planner',
    'retirement-planner': '/calculators/retirement-planner',
    'capital-gains': '/calculators/capital-gains-tax',
    'capital-gains-tax': '/calculators/capital-gains-tax',
    'capital-gain': '/calculators/capital-gains-tax',
    'car-finance': '/calculators/car-finance-lease',
    'car-finance-lease': '/calculators/car-finance-lease',
    'car-lease-vs-buy': '/calculators/car-finance-lease',
    'lease-vs-buy': '/calculators/car-finance-lease',
    'car-tco': '/car-tco-calculator',
    'tco': '/car-tco-calculator',
    'tco-calculator': '/car-tco-calculator',
    'car-tco-calculator': '/car-tco-calculator',
    'scientific-units': '/calculators/scientific-unit-engine',
    'scientific-unit-engine': '/calculators/scientific-unit-engine',
    'unit-engine': '/calculators/scientific-unit-engine',
    'pressure-converter': '/calculators/scientific-unit-engine',
    'unit': '/unit-converter',
    'units': '/unit-converter',
    'privacy': '/privacy-policy',
    'privacy-policy': '/privacy-policy',
    'terms': '/terms-of-service',
    'terms-of-service': '/terms-of-service',
    'about-us': '/about',
    'contact-us': '/contact',
    'suggest-feature': '/suggest',
    'insights': '/all',
  };

  if (legacyAliases[subPathLower]) {
    const canonicalTarget = localizePath(legacyAliases[subPathLower], lang);
    if (canonicalTarget !== pathname) {
      return canonicalTarget;
    }
  }

  // Strip /en prefix on all English routes (e.g. /en -> /, /en/all -> /, /en/mortgage-calculator -> /mortgage-calculator)
  if (hadLangPrefix && lang === 'en') {
    const unprefixed = subPath ? localizePath(`/${subPath}`, 'en') : '/';
    if (unprefixed !== pathname) {
      return unprefixed;
    }
  }

  // Bare /all redirects to root "/"
  if (!hadLangPrefix && subPathLower === 'all') {
    return '/';
  }

  // Bare non-default language roots (/he, /he/, /ar) resolve to canonical /<lang>/all
  if (hadLangPrefix && lang !== 'en' && parts.length === 1) {
    return `/${lang}/all`;
  }

  // Trailing slash / .html cleanup on already canonical routes
  const normalizedTarget = hadLangPrefix
    ? localizePath(subPath ? `/${subPath}` : '/all', lang)
    : raw;
  if (normalizedTarget !== pathname) {
    return normalizedTarget;
  }

  return null;
}

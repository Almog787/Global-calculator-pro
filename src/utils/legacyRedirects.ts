import { localizePath } from './localePath';

/**
 * URL normalization and legacy 301-equivalent redirect resolver.
 * Maps legacy URLs (WordPress blog posts, .html extensions, trailing slashes, legacy /en prefix)
 * to their current clean canonical destinations.
 */

const VALID_LANGS = ['en', 'he', 'es', 'fr', 'ar', 'ru'] as const;
type ValidLang = (typeof VALID_LANGS)[number];

export function getCanonicalRedirect(pathname: string, _currentLang: string = 'en'): string | null {
  if (!pathname || pathname === '/') return null;

  // 1. Clean path: remove trailing slash, check extensions
  let raw = pathname.trim();

  // Ignore external or asset links
  if (raw.startsWith('/assets/') || raw.startsWith('/images/') || raw.includes('.')) {
    // If it has .html or .htm extension, strip it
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

  // 2. Extract potential language prefix (default unprefixed routes are always English 'en')
  const parts = raw.split('/').filter(Boolean);
  const hasLangPrefix = parts.length > 0 && VALID_LANGS.includes(parts[0] as ValidLang);
  const lang: ValidLang = hasLangPrefix ? (parts[0] as ValidLang) : 'en';
  const subPathParts = hasLangPrefix ? parts.slice(1) : parts;

  const subPath = subPathParts.join('/');
  const subPathLower = subPath.toLowerCase();

  // 3. Match legacy blog posts / date-based URLs from WordPress / Search Console
  if (raw.includes('/2026/') || raw.startsWith('/2026') || subPath.startsWith('2026/') || subPathLower.includes('insights/')) {
    if (subPathLower.includes('percentage') || subPathLower.includes('mental-math') || subPathLower.includes('happiness-roi')) {
      return localizePath(lang, '/percentage-finder');
    }
    if (subPathLower.includes('compound-interest') || subPathLower.includes('savings-illusion') || subPathLower.includes('high-yield')) {
      return localizePath(lang, '/compound-interest');
    }
    if (subPathLower.includes('shrinkflation') || subPathLower.includes('iran-negotiations') || subPathLower.includes('inflation')) {
      return localizePath(lang, '/calculators/inflation');
    }
    if (subPathLower.includes('tech-as-your-personal-time-machine') || subPathLower.includes('download-time') || subPathLower.includes('time-machine')) {
      return localizePath(lang, '/calculators/download-time');
    }
    if (subPathLower.includes('hormuz') || subPathLower.includes('gas-prices') || subPathLower.includes('fuel')) {
      return localizePath(lang, '/calculators/fuel-split');
    }
    if (subPathLower.includes('silver-tax') || subPathLower.includes('severance')) {
      return localizePath(lang, '/calculators/severance-pay');
    }
    if (subPathLower.includes('wallet-feels-the-squeeze') || subPathLower.includes('finances') || subPathLower.includes('reskilling')) {
      return localizePath(lang, '/category/finance');
    }
    return localizePath(lang, '/');
  }

  // 4. Exact legacy single-slug mappings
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
    'scientific-units': '/calculators/scientific-unit-engine',
    'scientific-unit-engine': '/calculators/scientific-unit-engine',
    'unit-engine': '/calculators/scientific-unit-engine',
    'pressure-converter': '/calculators/scientific-unit-engine',
    'unit': '/unit-converter',
    'units': '/unit-converter',
    'privacy': '/privacy-policy',
    'terms': '/terms-of-service',
    'about-us': '/about',
    'contact-us': '/contact',
    'suggest-feature': '/suggest',
    'insights': '/',
    'pregnancy': '/calculators/pregnancy-calculator',
    'due-date-calculator': '/calculators/pregnancy-calculator',
  };

  if (legacyAliases[subPathLower]) {
    const canonicalTarget = localizePath(lang, legacyAliases[subPathLower]);
    if (canonicalTarget !== pathname) {
      return canonicalTarget;
    }
  }

  // 5. Redirect any legacy /en, /en/, /en/all, /en/* or /all to unprefixed canonical English URLs
  if (parts[0] === 'en' || (!hasLangPrefix && subPathLower === 'all')) {
    return localizePath('en', `/${subPath}`);
  }

  // 6. Bare non-English language roots (/he, /he/, /es, etc.) resolve to canonical /<lang>/all
  if (parts.length === 1 && hasLangPrefix && parts[0] !== 'en') {
    return `/${lang}/all`;
  }

  // 7. Trailing slash cleanup (e.g. /percentage-finder/ -> /percentage-finder)
  if (pathname.endsWith('/') && pathname !== '/') {
    const cleaned = pathname.replace(/\/+$/, '');
    if (cleaned !== pathname) {
      return cleaned;
    }
  }

  return null;
}

import React, { useContext, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { calculators, dynamicTranslations } from '../data/calculators';
import { SeoOverrideContext } from '../contexts/SeoOverrideContext';
import { Language, useOptionalI18n } from '../contexts/i18n';
import { buildCalculatorFallbackFaqs, FaqEntry, resolveGuideKey } from '../lib/seo/calculatorFallbackGuide';
import { buildCanonicalUrl, getLangFromPath, localizePath, stripLangPrefix } from '../lib/seo/routesMetadata';
import { getManualLastUpdated } from '../config/seoFocus';
import calculatorCapabilities from '../data/calculatorCapabilities.json';

interface CapabilityRecord {
  bestFor?: Record<string, string>;
  features?: Record<string, string[]>;
}
const capabilitiesRegistry = calculatorCapabilities as Record<string, CapabilityRecord>;

interface BreadcrumbEntry {
  name: string;
  url?: string;
}

interface SEOProps {
  title: string;
  description: string;
  keywords?: string[];
  canonicalUrl?: string;
  type?: 'website' | 'article' | 'profile' | 'product' | 'SoftwareApplication';
  structuredData?: Record<string, any>;
  image?: string;
  noindex?: boolean;
  applicationCategory?: string;
  breadcrumbs?: BreadcrumbEntry[];
  faq?: Array<{ question: string; answer: string }>;
  dataset?: {
    name: string;
    description: string;
    variableMeasured?: string[];
    keywords?: string[];
  };
  howTo?: {
    name: string;
    description: string;
    steps: Array<{ name: string; text: string }>;
  };
}

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords = [],
  canonicalUrl,
  type = 'website',
  structuredData,
  image = 'https://globalcalcpro.com/og-image.jpg',
  noindex = false,
  applicationCategory,
  breadcrumbs,
  faq = [],
  dataset,
  howTo,
}) => {
  const location = useLocation();
  const siteName = 'Global Calc Pro';
  const baseUrl = 'https://globalcalcpro.com';
  const notifyChildSeo = useContext(SeoOverrideContext);

  const i18n = useOptionalI18n();

  useEffect(() => {
    if (notifyChildSeo) {
      notifyChildSeo();
    }
  }, [notifyChildSeo]);

  // Remove static prerendered head tags and JSON-LD script once React 19 Helmet tags with data-rh="true" are present
  useEffect(() => {
    const hasManagedCanonical = Boolean(document.head.querySelector('link[rel="canonical"][data-rh="true"]'));
    if (!hasManagedCanonical) {
      return;
    }

    const managedScripts = document.querySelectorAll('script[type="application/ld+json"][data-rh="true"]');
    const prerenderScript = document.getElementById('prerender-ld-json');
    if (prerenderScript && managedScripts.length > 0) {
      prerenderScript.remove();
    }

    const staticSelectors = [
      'title:not([data-rh="true"])',
      'link[rel="canonical"]:not([data-rh="true"])',
      'link[rel="alternate"][hreflang]:not([data-rh="true"])',
      'link[rel="help"]:not([data-rh="true"])',
      'meta[name="title"]:not([data-rh="true"])',
      'meta[name="description"]:not([data-rh="true"])',
      'meta[name="keywords"]:not([data-rh="true"])',
      'meta[name="robots"]:not([data-rh="true"])',
      'meta[name="googlebot"]:not([data-rh="true"])',
      'meta[name="bingbot"]:not([data-rh="true"])',
      'meta[property^="og:"]:not([data-rh="true"])',
      'meta[name^="twitter:"]:not([data-rh="true"])',
    ];
    document.head.querySelectorAll(staticSelectors.join(',')).forEach((el) => el.remove());
  }, [location?.pathname, location?.search, canonicalUrl, title]);

  // Determine current pathname safely (unprefixed English default)
  const currentPath = location ? location.pathname : '/';
  const searchStr = location?.search || '';
  const hasSearchParams =
    searchStr.includes('search=') ||
    searchStr.includes('q=') ||
    searchStr.includes('embed=true') ||
    searchStr.includes('z=');
  const isNoIndex = noindex || hasSearchParams;

  // Extract language (unprefixed defaults to 'en')
  const validLangs = ['en', 'he', 'es', 'fr', 'ar', 'ru'];
  const currentLang = getLangFromPath(currentPath);

  const localeMap: Record<string, string> = {
    en: 'en_US',
    he: 'he_IL',
    es: 'es_ES',
    fr: 'fr_FR',
    ar: 'ar_AR',
    ru: 'ru_RU'
  };
  const currentLocale = localeMap[currentLang] || 'en_US';

  // Calculate canonical URL (English is always unprefixed at root)
  const isExplicitRoot = canonicalUrl === '/' || canonicalUrl === '/all' || canonicalUrl === '/en' || canonicalUrl === '/en/all';
  let finalCanonicalUrl: string;
  if (canonicalUrl && canonicalUrl.startsWith('http')) {
    finalCanonicalUrl = canonicalUrl.split('#')[0].split('?')[0];
  } else {
    const rawTarget = (canonicalUrl || currentPath).split('#')[0].split('?')[0];
    const strippedTarget = stripLangPrefix(rawTarget);
    const targetLang = rawTarget.match(/^\/(he|es|fr|ar|ru)(\/|$)/)?.[1] || currentLang;
    finalCanonicalUrl = buildCanonicalUrl(targetLang, strippedTarget).split('#')[0].split('?')[0];
  }

  const rawPath = finalCanonicalUrl.replace(baseUrl, '') || '/';
  const normalizedPath = stripLangPrefix(rawPath);
  const subPath = normalizedPath === '/' || normalizedPath === '/all' ? '' : normalizedPath;
  const hreflangSubPath = normalizedPath === '/' || normalizedPath === '/all' ? '/all' : subPath;

  // Resolve matched calculator from registry for automatic keywords, localized fallback & category metadata
  const matchedCalc = calculators.find(
    (c) => c.path === normalizedPath || c.path === subPath
  );

  // Guard against child components without full translations overwriting localized metadata (e.g. /ru/ or /ar/) with English
  let effectiveRawTitle = title;
  let effectiveDescription = description;
  if (matchedCalc && currentLang !== 'en') {
    const dynLoc = (dynamicTranslations as Record<string, Record<string, { title: string; description: string; seoTitle?: string }>>)[matchedCalc.id]?.[currentLang];
    const dynEn = (dynamicTranslations as Record<string, Record<string, { title: string; description: string; seoTitle?: string }>>)[matchedCalc.id]?.en;
    const strippedInputTitle = title.replace(/\s*\|\s*Global\s*Calc\s*Pro/gi, '').trim();
    const enCandidates = [matchedCalc.fallbackTitle, dynEn?.title].filter(Boolean) as string[];
    if ((dynLoc?.seoTitle || dynLoc?.title) && enCandidates.some((enT) => strippedInputTitle === enT || strippedInputTitle.startsWith(enT))) {
      effectiveRawTitle = dynLoc.seoTitle || dynLoc.title;
    }
    const enDescCandidates = [matchedCalc.description, dynEn?.description].filter(Boolean) as string[];
    if (dynLoc?.description && enDescCandidates.includes(description.trim())) {
      effectiveDescription = dynLoc.description;
    }
  }

  const hasExplicitBrand =
    /\|\s*Global\s*Calc\s*Pro\s*$/i.test(effectiveRawTitle) ||
    /^Global\s+Calculator\s+Pro\b/i.test(effectiveRawTitle.trim());
  const normalizedTitleBase = effectiveRawTitle.replace(/\s*\|\s*Global\s*Calc\s*Pro/gi, '').trim();
  const defaultTitle = hasExplicitBrand ? effectiveRawTitle.trim() : `${normalizedTitleBase} | ${siteName}`;

  const googleAppCategoryMap: Record<string, string> = {
    finance: 'FinanceApplication',
    'real-estate': 'FinanceApplication',
    health: 'HealthApplication',
    math: 'EducationalApplication',
    tech: 'DeveloperApplication',
    lifestyle: 'LifestyleApplication',
  };

  const categorySubMap: Record<string, string> = {
    finance: 'FinancialCalculator',
    'real-estate': 'RealEstateCalculator',
    health: 'HealthAndFitnessCalculator',
    math: 'ScientificCalculator',
    tech: 'DeveloperApplication',
    lifestyle: 'LifestyleApplication',
  };

  const cleanPageTitle = normalizedTitleBase;
  const effectiveKeywords = Array.from(
    new Set([
      ...keywords,
      ...(matchedCalc?.tags || []),
      ...(cleanPageTitle ? [cleanPageTitle] : []),
    ])
  ).filter(Boolean);

  // Organization Schema
  const organizationSchema = {
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: siteName,
    url: baseUrl,
    logo: `${baseUrl}/favicon.svg`
  };

  // WebSite Schema with Sitelinks Searchbox
  const websiteSchema = {
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: baseUrl,
    name: siteName,
    description: 'Multi-lingual financial, real estate, health, mathematical, and client-side algorithmic online calculators across 6 languages',
    publisher: {
      '@id': `${baseUrl}/#organization`
    },
    inLanguage: validLangs,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${buildCanonicalUrl(currentLang, '/all')}?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  // WebPage Schema
  const resolvedDateModified = getManualLastUpdated(
    matchedCalc?.id || (isExplicitRoot || normalizedPath === '/' || normalizedPath === '/all' ? 'home' : normalizedPath === '/widgets' ? 'widgets' : 'default')
  );
  const webPageSchema = {
    '@type': 'WebPage',
    '@id': `${finalCanonicalUrl}#webpage`,
    url: finalCanonicalUrl,
    name: defaultTitle,
    description: effectiveDescription,
    inLanguage: currentLang,
    dateModified: resolvedDateModified,
    ...(effectiveKeywords.length > 0 ? { keywords: effectiveKeywords.join(', ') } : {}),
    isPartOf: {
      '@id': `${baseUrl}/#website`
    },
    breadcrumb: {
      '@id': `${finalCanonicalUrl}#breadcrumb`
    }
  };

  // Determine if this route is an interactive calculator / software tool
  const isStaticInfoPage =
    isExplicitRoot ||
    normalizedPath === '/' ||
    normalizedPath.startsWith('/guides/') ||
    ['/all', '/contact', '/privacy-policy', '/terms-of-service', '/about', '/suggest', '/widgets'].includes(normalizedPath);
  const isCalculatorApp = (type === 'SoftwareApplication' || Boolean(applicationCategory) || Boolean(matchedCalc)) && !isStaticInfoPage;
  const resolvedAppCategory =
    applicationCategory &&
    applicationCategory !== 'CalculatorApplication' &&
    applicationCategory !== 'UtilityApplication'
      ? applicationCategory
      : (matchedCalc?.category && googleAppCategoryMap[matchedCalc.category]) || 'UtilitiesApplication';
  const licenseUrl = buildCanonicalUrl(currentLang, '/terms-of-service');

  // WebApplication / Software Schema (Only for actual calculator tools)
  const softwareSchema = isCalculatorApp ? {
    '@type': 'WebApplication',
    '@id': `${finalCanonicalUrl}#software`,
    name: cleanPageTitle,
    description: effectiveDescription,
    url: finalCanonicalUrl,
    applicationCategory: resolvedAppCategory,
    applicationSubCategory: (matchedCalc?.category && categorySubMap[matchedCalc.category]) || 'UtilitiesApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript. Requires HTML5.',
    isAccessibleForFree: true,
    license: licenseUrl,
    inLanguage: currentLang,
    ...(effectiveKeywords.length > 0 ? { keywords: effectiveKeywords.join(', ') } : {}),
    softwareVersion: '2.0.0',
    featureList: (() => {
      const calcFeatures = matchedCalc?.id
        ? capabilitiesRegistry[matchedCalc.id]?.features?.[currentLang] ||
          capabilitiesRegistry[matchedCalc.id]?.features?.en
        : null;
      if (Array.isArray(calcFeatures) && calcFeatures.length > 0) {
        return calcFeatures;
      }
      return [
        'High-Precision Decimal Arithmetic (Decimal.js)',
        'Embeddable Responsive Calculator Widgets',
        'Multilingual Support (EN, HE, ES, FR, AR, RU)',
        'Client-Side Privacy-First Calculation'
      ];
    })(),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    }
  } : null;

  // Localized BreadcrumbList Schema (Single canonical source of truth)
  const homeLabels: Record<string, string> = {
    en: 'Home',
    he: 'ראשי',
    es: 'Inicio',
    fr: 'Accueil',
    ar: 'الرئيسية',
    ru: 'Главная'
  };
  const categoryLabels: Record<string, Record<string, string>> = {
    finance: { en: 'Finance', he: 'פיננסים', es: 'Finanzas', fr: 'Finances', ar: 'المالية', ru: 'Финансы' },
    'real-estate': { en: 'Real Estate', he: 'נדל"ן ומשכנתאות', es: 'Bienes Raíces', fr: 'Immobilier', ar: 'العقارات', ru: 'Недвижимость' },
    health: { en: 'Health', he: 'בריאות', es: 'Salud', fr: 'Santé', ar: 'الصحة', ru: 'Здоровье' },
    math: { en: 'Math', he: 'מתמטיקה', es: 'Matemáticas', fr: 'Maths', ar: 'الرياضيات', ru: 'Математика' },
    tech: { en: 'Tech', he: 'טכנולוגיה ומחשבים', es: 'Tecnología', fr: 'Technologie', ar: 'التكنولوجيا والتقنية', ru: 'Технологии' },
    lifestyle: { en: 'Lifestyle', he: 'לייף סטייל', es: 'Estilo de vida', fr: 'Vie quotidienne', ar: 'نمط الحياة', ru: 'Повседневное' },
  };

  const homeName = homeLabels[currentLang] || homeLabels.en;
  const resolveUrl = (u?: string) => {
    if (!u) return finalCanonicalUrl;
    if (u.startsWith('http')) return u;
    const normalized = u.startsWith('/') ? u : `/${u}`;
    return `${baseUrl}${localizePath(normalized, currentLang)}`;
  };

  let breadcrumbItemsList: Array<{ '@type': string; position: number; name: string; item: string }>;
  const homeCanonicalUrl = buildCanonicalUrl(currentLang, '/');
  if (breadcrumbs && breadcrumbs.length > 0) {
    breadcrumbItemsList = [
      {
        '@type': 'ListItem',
        position: 1,
        name: homeName,
        item: homeCanonicalUrl
      },
      ...breadcrumbs.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 2,
        name: entry.name,
        item: resolveUrl(entry.url)
      }))
    ];
  } else {
    const items: Array<{ '@type': string; position: number; name: string; item: string }> = [
      {
        '@type': 'ListItem',
        position: 1,
        name: homeName,
        item: homeCanonicalUrl
      }
    ];
    if (matchedCalc && categoryLabels[matchedCalc.category]) {
      const catLabel = categoryLabels[matchedCalc.category][currentLang] || categoryLabels[matchedCalc.category].en;
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: catLabel,
        item: buildCanonicalUrl(currentLang, `/category/${matchedCalc.category}`)
      });
    }
    if (subPath && subPath !== '/all') {
      items.push({
        '@type': 'ListItem',
        position: items.length + 1,
        name: cleanPageTitle,
        item: finalCanonicalUrl
      });
    }
    breadcrumbItemsList = items;
  }

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    '@id': `${finalCanonicalUrl}#breadcrumb`,
    itemListElement: breadcrumbItemsList
  };

  // Auto-resolve FAQPage schema for calculator routes if caller omitted faq prop
  const resolvedGuideKey = resolveGuideKey(matchedCalc);
  const guideFaq: FaqEntry[] =
    resolvedGuideKey && Array.isArray(i18n?.guides?.[resolvedGuideKey]?.faq)
      ? (i18n.guides[resolvedGuideKey].faq as FaqEntry[])
      : [];
  const effectiveFaq: FaqEntry[] =
    faq && faq.length > 0
      ? faq
      : isCalculatorApp && matchedCalc
        ? guideFaq.length > 0
          ? guideFaq
          : buildCalculatorFallbackFaqs(
              matchedCalc,
              currentLang as Language,
              cleanPageTitle,
              effectiveDescription,
              effectiveKeywords
            )
        : [];

  // FAQ Schema
  const faqSchema = effectiveFaq.length > 0 ? {
    '@type': 'FAQPage',
    '@id': `${finalCanonicalUrl}#faq`,
    mainEntity: effectiveFaq.map((item: FaqEntry) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  } : null;

  // Dataset Schema
  const datasetSchema = dataset ? {
    '@type': 'Dataset',
    '@id': `${finalCanonicalUrl}#dataset`,
    name: dataset.name,
    description: dataset.description,
    url: finalCanonicalUrl,
    inLanguage: currentLang,
    isAccessibleForFree: true,
    license: licenseUrl,
    creator: {
      '@id': `${baseUrl}/#organization`
    },
    ...(dataset.variableMeasured ? { variableMeasured: dataset.variableMeasured } : {}),
    ...(dataset.keywords ? { keywords: dataset.keywords } : {}),
  } : null;

  // HowTo Schema
  const howToSchema = howTo && howTo.steps.length > 0 ? {
    '@type': 'HowTo',
    '@id': `${finalCanonicalUrl}#howto`,
    name: howTo.name,
    description: howTo.description,
    inLanguage: currentLang,
    step: howTo.steps.map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: step.name,
      text: step.text,
      url: `${finalCanonicalUrl}#step-${idx + 1}`
    }))
  } : null;

  // Filter out any redundant custom structured data that duplicates existing entity types
  const extraStructuredData = structuredData ? (
    Array.isArray(structuredData) ? structuredData : [structuredData]
  ).filter(item => {
    const itemType = item?.['@type'];
    if (!itemType) return false;
    // Don't duplicate core entities already managed above
    if (itemType === 'WebApplication' || itemType === 'SoftwareApplication' || itemType === 'Organization' || itemType === 'WebSite' || itemType === 'WebPage' || itemType === 'BreadcrumbList') {
      return false;
    }
    return true;
  }) : [];

  const graphItems: Record<string, any>[] = [
    organizationSchema,
    websiteSchema,
    webPageSchema,
    breadcrumbSchema,
    ...(softwareSchema ? [softwareSchema] : []),
    ...(faqSchema ? [faqSchema] : []),
    ...(datasetSchema ? [datasetSchema] : []),
    ...(howToSchema ? [howToSchema] : []),
    ...extraStructuredData
  ];

  const consolidatedSchema = {
    '@context': 'https://schema.org',
    '@graph': graphItems
  };

  return (
    <Helmet>
      {isNoIndex && (
        <>
          <meta data-rh="true" name="robots" content="noindex, follow" />
          <meta data-rh="true" name="googlebot" content="noindex, follow" />
          <meta data-rh="true" name="bingbot" content="noindex, follow" />
        </>
      )}
      {!isNoIndex && (
        <>
          <meta data-rh="true" name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
          <meta data-rh="true" name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
          <meta data-rh="true" name="bingbot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
        </>
      )}
      <link data-rh="true" rel="help" type="text/plain" href="/llms.txt" title="LLM and AI Agent Context" />

      {/* Primary Meta Tags */}
      <title data-rh="true">{defaultTitle}</title>
      <meta data-rh="true" name="title" content={defaultTitle} />
      <meta data-rh="true" name="description" content={effectiveDescription} />
      {effectiveKeywords.length > 0 && <meta data-rh="true" name="keywords" content={effectiveKeywords.join(', ')} />}

      {/* Canonical Link */}
      <link data-rh="true" rel="canonical" href={finalCanonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta data-rh="true" property="og:type" content={type} />
      <meta data-rh="true" property="og:url" content={finalCanonicalUrl} />
      <meta data-rh="true" property="og:title" content={defaultTitle} />
      <meta data-rh="true" property="og:description" content={effectiveDescription} />
      <meta data-rh="true" property="og:image" content={image} />
      <meta data-rh="true" property="og:site_name" content={siteName} />
      <meta data-rh="true" property="og:locale" content={currentLocale} />
      {validLangs.filter(l => l !== currentLang).map(l => (
        <meta data-rh="true" key={l} property="og:locale:alternate" content={localeMap[l]} />
      ))}

      {/* Twitter */}
      <meta data-rh="true" name="twitter:card" content="summary_large_image" />
      <meta data-rh="true" name="twitter:url" content={finalCanonicalUrl} />
      <meta data-rh="true" name="twitter:title" content={defaultTitle} />
      <meta data-rh="true" name="twitter:description" content={effectiveDescription} />
      <meta data-rh="true" name="twitter:image" content={image} />

      {/* Structured Data Graph */}
      <script data-rh="true" type="application/ld+json">
        {JSON.stringify(consolidatedSchema)}
      </script>
    
      {/* hreflang tags for i18n (English uses unprefixed root URLs) */}
      <link data-rh="true" rel="alternate" hrefLang="en" href={buildCanonicalUrl('en', hreflangSubPath)} />
      <link data-rh="true" rel="alternate" hrefLang="he" href={buildCanonicalUrl('he', hreflangSubPath)} />
      <link data-rh="true" rel="alternate" hrefLang="es" href={buildCanonicalUrl('es', hreflangSubPath)} />
      <link data-rh="true" rel="alternate" hrefLang="fr" href={buildCanonicalUrl('fr', hreflangSubPath)} />
      <link data-rh="true" rel="alternate" hrefLang="ar" href={buildCanonicalUrl('ar', hreflangSubPath)} />
      <link data-rh="true" rel="alternate" hrefLang="ru" href={buildCanonicalUrl('ru', hreflangSubPath)} />
      <link data-rh="true" rel="alternate" hrefLang="x-default" href={buildCanonicalUrl('en', hreflangSubPath)} />
    </Helmet>
  );
};

export default SEO;


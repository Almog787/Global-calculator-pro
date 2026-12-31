import { describe, it, expect } from 'vitest';
import { SUPPORTED_LANGUAGES, STATIC_ROUTES, buildCanonicalUrl, generateStructuredData } from './routesMetadata';
import fs from 'fs';
import path from 'path';

describe('Prerendering & Metadata Registry Unit Tests', () => {
  it('should support all 6 core languages', () => {
    expect(SUPPORTED_LANGUAGES).toEqual(['en', 'he', 'es', 'fr', 'ar', 'ru']);
  });

  it('should generate accurate canonical URLs across languages', () => {
    expect(buildCanonicalUrl('en', '/')).toBe('https://globalcalcpro.com/');
    expect(buildCanonicalUrl('en', '/mortgage-calculator')).toBe('https://globalcalcpro.com/mortgage-calculator');
    expect(buildCanonicalUrl('he', '/mortgage-calculator')).toBe('https://globalcalcpro.com/he/mortgage-calculator');
    expect(buildCanonicalUrl('es', '/widgets')).toBe('https://globalcalcpro.com/es/widgets');
  });

  it('should generate valid Schema.org WebApplication JSON-LD payload', () => {
    const schema = generateStructuredData(
      'Mortgage Calculator',
      'Calculate monthly payments and amortization schedules.',
      'https://globalcalcpro.com/mortgage-calculator',
      'en',
      'WebApplication'
    );

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('WebApplication');
    expect(schema.name).toBe('Mortgage Calculator');
    expect(schema.url).toBe('https://globalcalcpro.com/mortgage-calculator');
    expect(schema.offers.price).toBe('0');
    expect(schema.inLanguage).toBe('en');
    expect(schema.applicationCategory).toBe('UtilitiesApplication');
    expect(schema.license).toBe('https://globalcalcpro.com/terms-of-service');
  });

  it('should cover all key static pages in STATIC_ROUTES', () => {
    expect(STATIC_ROUTES).toContain('/');
    expect(STATIC_ROUTES).toContain('/all');
    expect(STATIC_ROUTES).toContain('/widgets');
    expect(STATIC_ROUTES).toContain('/contact');
    expect(STATIC_ROUTES).toContain('/about');
    expect(STATIC_ROUTES).toContain('/privacy-policy');
  });

  it('scripts/prerender.js exists and handles structured data injection', () => {
    const prerenderScript = fs.readFileSync(path.resolve(process.cwd(), 'scripts/prerender.js'), 'utf8');
    expect(prerenderScript).toContain('createSchemaJsonLd');
    expect(prerenderScript).toContain('application/ld+json');
    expect(prerenderScript).toContain('rel="canonical"');
    expect(prerenderScript).toContain('hreflang=');
    expect(prerenderScript).toContain('localizedHeader');
    expect(prerenderScript).toContain('googleAppCategoryMap');
    expect(prerenderScript).toContain('/terms-of-service');
    expect(prerenderScript).toContain('calculatorCapabilities.json');
    expect(prerenderScript).toContain('calculatorComparisons.json');
    expect(prerenderScript).toContain('eeatAttribution.json');
    expect(prerenderScript).toContain('programmaticScenarios.json');
    expect(prerenderScript).toContain('benchmarks.json');
    expect(prerenderScript).toContain('featureList');
  });

  it('benchmarks.json, eeatAttribution.json, and calculatorComparisons.json cover all locales and calculators', async () => {
    const { calculators } = await import('../../data/calculators');
    const benchmarks = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'src/data/benchmarks.json'), 'utf8')
    );
    const eeat = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'src/data/eeatAttribution.json'), 'utf8')
    );
    const comparisons = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'src/data/calculatorComparisons.json'), 'utf8')
    );

    const { resolveGuideKey } = await import('./calculatorFallbackGuide');
    const benchKeys = Object.keys(benchmarks);
    expect(benchKeys.length).toBeGreaterThanOrEqual(calculators.length);
    for (const calc of calculators) {
      const gKey = resolveGuideKey(calc);
      const calcBench = benchmarks[calc.id] || benchmarks[gKey];
      expect(calcBench, `Missing benchmark entry for calculator "${calc.id}" (guideKey: "${gKey}")`).toBeDefined();
    }
    for (const key of benchKeys) {
      const entry = benchmarks[key];
      expect(Array.isArray(entry.rows) && entry.rows.length).toBeGreaterThanOrEqual(3);
      for (const lang of SUPPORTED_LANGUAGES) {
        expect(entry.title?.[lang]?.trim().length, `Missing benchmark title for ${key}:${lang}`).toBeGreaterThan(3);
        expect(entry.description?.[lang]?.trim().length, `Missing benchmark description for ${key}:${lang}`).toBeGreaterThan(5);
        expect(entry.directAnswer?.[lang]?.trim().length, `Missing benchmark directAnswer for ${key}:${lang}`).toBeGreaterThan(10);
        expect(Array.isArray(entry.headers?.[lang]) && entry.headers[lang].length, `Missing benchmark headers for ${key}:${lang}`).toBeGreaterThanOrEqual(3);
        expect(entry.expertTip?.[lang]?.trim().length, `Missing benchmark expertTip for ${key}:${lang}`).toBeGreaterThan(10);
      }
    }

    const categories = ['finance', 'real-estate', 'health', 'math', 'lifestyle', 'tech'];
    const forbiddenCategoryTerms = /Spitzer|amortization models|לוחות סילוקין|hospitality benchmarks|תקני אירוח|date-time delta|Naegele|כלל נייגלה|Mifflin-St Jeor|Peltier|Cap Rate/i;
    for (const cat of categories) {
      for (const lang of SUPPORTED_LANGUAGES) {
        const rev = eeat.categoryReviewers?.[cat]?.[lang];
        expect(rev, `Missing E-E-A-T reviewer for ${cat}:${lang}`).toBeDefined();
        expect(rev.role?.trim().length).toBeGreaterThan(3);
        expect(rev.cert?.trim().length).toBeGreaterThan(3);
        expect(rev.methodology?.trim().length).toBeGreaterThan(10);
        expect(rev.methodology, `Mismatched calc-specific term in categoryReviewers.${cat}.${lang}`).not.toMatch(forbiddenCategoryTerms);
        expect(rev.ymylNotice?.trim().length).toBeGreaterThan(10);
      }
    }
    for (const [calcId, localizedMap] of Object.entries(eeat.calculatorMethodologies || {})) {
      const map = localizedMap as Record<string, string>;
      for (const lang of SUPPORTED_LANGUAGES) {
        expect(map[lang]?.trim().length, `Missing calculatorMethodologies.${calcId}.${lang}`).toBeGreaterThan(15);
      }
    }

    const validIds = new Set(calculators.map((c) => c.id));
    for (const calc of calculators) {
      const comp = comparisons[calc.id];
      expect(comp, `Missing comparison entry for calculator ${calc.id}`).toBeDefined();
      for (const lang of SUPPORTED_LANGUAGES) {
        expect(comp.currentRole?.[lang]?.trim().length, `Missing currentRole for ${calc.id}:${lang}`).toBeGreaterThan(10);
      }
      expect(Array.isArray(comp.alternatives) && comp.alternatives.length).toBeGreaterThanOrEqual(2);
      for (const alt of comp.alternatives) {
        expect(validIds.has(alt.targetId), `Invalid targetId "${alt.targetId}" in ${calc.id}`).toBe(true);
        expect(alt.targetId, `Self-referencing comparison target in ${calc.id}`).not.toBe(calc.id);
        for (const lang of SUPPORTED_LANGUAGES) {
          expect(alt.whenToUse?.[lang]?.trim().length, `Missing whenToUse for ${calc.id}->${alt.targetId}:${lang}`).toBeGreaterThan(10);
        }
      }
    }
  });

  it('every calculator resolves a complete localized guide and FAQ in all 6 languages', async () => {
    const { calculators } = await import('../../data/calculators');
    const { resolveGuideKey } = await import('./calculatorFallbackGuide');

    for (const lang of SUPPORTED_LANGUAGES) {
      const localeJson = JSON.parse(
        fs.readFileSync(path.resolve(process.cwd(), `src/locales/${lang}.json`), 'utf8')
      );
      for (const calc of calculators) {
        const gKey = resolveGuideKey(calc);
        const guide = localeJson.guides?.[gKey];
        expect(guide, `Missing guide "${gKey}" for ${calc.id} in ${lang}.json`).toBeDefined();
        expect(guide.guideTitle?.trim().length).toBeGreaterThan(5);
        expect(guide.guideDesc?.trim().length).toBeGreaterThan(15);
        expect(guide.formulaHeading?.trim().length).toBeGreaterThan(3);
        expect(Array.isArray(guide.formulaLines) && guide.formulaLines.length).toBeGreaterThanOrEqual(2);
        expect(Array.isArray(guide.faq) && guide.faq.length).toBeGreaterThanOrEqual(1);
      }
    }
  });
});

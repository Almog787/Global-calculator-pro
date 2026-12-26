import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { calculators } from '../data/calculators';
import {
  getClusterForCalculator,
  getLastUpdatedYear,
  getManualLastUpdated,
  getTier1ClustersForLang,
  isTier1ForLang,
} from './seoFocus';
import {
  getContextualCtaForCluster,
  getCtaLinkAttributes,
  MONETIZATION_CONFIG,
} from './monetization';
import {
  AVAILABLE_WIDGETS,
  generateIframeCode,
  generateReactCode,
  generateWebComponentCode,
} from '../lib/widgets/widgetsConfig';

describe('SEO focus, monetization, and safe widget attribution invariants', () => {
  const validCalcIds = new Set(calculators.map((c) => c.id));

  it('keeps adsenseEnabled false by default with anti-CLS reserved height', () => {
    expect(MONETIZATION_CONFIG.adsenseEnabled).toBe(false);
    expect(MONETIZATION_CONFIG.reservedAdMinHeightPx).toBeGreaterThanOrEqual(200);
  });

  it('separates Tier 1 clusters cleanly between Hebrew and English', () => {
    const heClusters = getTier1ClustersForLang('he');
    const enClusters = getTier1ClustersForLang('en');

    expect(heClusters.map((c) => c.key)).toEqual([
      'mortgageRealEstate',
      'salaryEquityTax',
      'businessVatCar',
    ]);
    expect(enClusters.map((c) => c.key)).toEqual(['financeVat', 'proDevTools']);

    // Keep Finance & VAT separate from Pro & Dev Tools in English
    const financeSet = new Set(enClusters[0].ids);
    const devToolsSet = new Set(enClusters[1].ids);
    for (const id of financeSet) {
      expect(devToolsSet.has(id)).toBe(false);
    }

    // Israeli-only calculators stay Tier 1 in Hebrew, not diluted into English Tier 1
    expect(isTier1ForLang('purchase-appreciation-tax', 'he')).toBe(true);
    expect(isTier1ForLang('purchase-appreciation-tax', 'en')).toBe(false);
    expect(isTier1ForLang('investment-metrics', 'en')).toBe(true);
    expect(getClusterForCalculator('investment-metrics', 'en')).toBe('financeVat');
    expect(getClusterForCalculator('color-contrast', 'en')).toBe('proDevTools');
  });

  it('references only valid calculator IDs across all Tier 1 clusters', () => {
    for (const lang of ['he', 'en']) {
      for (const cluster of getTier1ClustersForLang(lang)) {
        for (const id of cluster.ids) {
          expect(validCalcIds.has(id), `Missing calculator id "${id}" in ${lang}.${cluster.key}`).toBe(true);
        }
      }
    }
  });

  it('provides valid ISO manual fallback lastUpdated dates', () => {
    expect(getManualLastUpdated('vat')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getManualLastUpdated('nonexistent-key')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getLastUpdatedYear('vat')).toMatch(/^\d{4}$/);
  });

  it('uses honest internal CTAs by default and enforces sponsored rel for external partners', () => {
    const heMortgageCta = getContextualCtaForCluster('mortgageRealEstate', 'he');
    expect(heMortgageCta).not.toBeNull();
    expect(heMortgageCta?.href).toBe('/he/contact');
    expect(getCtaLinkAttributes(heMortgageCta!)).toEqual({});

    const enFinanceCta = getContextualCtaForCluster('financeVat', 'en');
    expect(enFinanceCta).not.toBeNull();
    expect(enFinanceCta?.href).toBe('/widgets');

    expect(
      getCtaLinkAttributes({
        eyebrow: 'Partner',
        title: 'Test',
        description: 'Test',
        ctaLabel: 'Go',
        href: 'https://partner.example.com',
        isExternalPartner: true,
      })
    ).toEqual({
      rel: 'sponsored noopener noreferrer',
      target: '_blank',
    });
  });

  it('emits rel="nofollow noopener noreferrer" on all widget embed snippets', () => {
    const widget = AVAILABLE_WIDGETS[0];
    const options = {
      widget,
      widgetLang: 'en' as const,
      uiLang: 'en' as const,
      width: '100%',
      height: 600,
      theme: 'light' as const,
      includeBacklink: true,
    };

    expect(generateIframeCode(options)).toContain('rel="nofollow noopener noreferrer"');
    expect(generateReactCode(options)).toContain('rel="nofollow noopener noreferrer"');
    expect(generateWebComponentCode(options)).toContain('rel="nofollow noopener noreferrer"');
  });

  it('does not emit priority or changefreq in scripts/generate-sitemap.js', () => {
    const sitemapScript = readFileSync(resolve('scripts/generate-sitemap.js'), 'utf8');
    expect(sitemapScript).not.toContain('<priority>');
    expect(sitemapScript).not.toContain('<changefreq>');
    expect(sitemapScript).not.toMatch(/fs\.statSync\s*\(/);
  });

  it('guards ContactUs privacy and centralized ContextualActionCard + embed nofollow', () => {
    const contactSrc = readFileSync(resolve('src/pages/ContactUs.tsx'), 'utf8');
    expect(contactSrc).not.toContain('useUrlState');

    const shareSrc = readFileSync(resolve('src/components/ShareActions.tsx'), 'utf8');
    expect(shareSrc).not.toContain('ContextualActionCard');

    const appSrc = readFileSync(resolve('src/App.tsx'), 'utf8');
    expect(appSrc).toContain('!isEmbed && <ContextualActionCard calculatorPath={location.pathname} />');
    expect(appSrc).toContain('rel="nofollow noopener noreferrer"');
  });
});

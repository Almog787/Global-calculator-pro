import { describe, it, expect } from 'vitest';
import {
  localizePath,
  buildFullCanonicalUrl,
  extractLangFromPathname,
  stripLangPrefix,
} from './localePath';

describe('localePath URL utilities', () => {
  it('omits /en prefix for all English routes including home and /all', () => {
    expect(localizePath('en', '/')).toBe('/');
    expect(localizePath('en', '/all')).toBe('/');
    expect(localizePath('en', '/en/all')).toBe('/');
    expect(localizePath('en', '/mortgage-calculator')).toBe('/mortgage-calculator');
    expect(localizePath('en', '/en/calculators/vat')).toBe('/calculators/vat');
    expect(localizePath('en', '/category/finance')).toBe('/category/finance');
    expect(localizePath('en', '/widgets')).toBe('/widgets');
    expect(localizePath('en', '/bmi-calculator?height=160&weight=64')).toBe('/bmi-calculator?height=160&weight=64');
  });

  it('keeps language prefix for non-English languages', () => {
    expect(localizePath('he', '/')).toBe('/he/all');
    expect(localizePath('he', '/all')).toBe('/he/all');
    expect(localizePath('he', '/mortgage-calculator')).toBe('/he/mortgage-calculator');
    expect(localizePath('es', '/calculators/vat')).toBe('/es/calculators/vat');
    expect(localizePath('fr', '/widgets')).toBe('/fr/widgets');
    expect(localizePath('ar', '/about')).toBe('/ar/about');
    expect(localizePath('ru', '/guides/205-55r16-vs-225-45r17')).toBe('/ru/guides/205-55r16-vs-225-45r17');
  });

  it('builds canonical HTTPS URLs cleanly', () => {
    expect(buildFullCanonicalUrl('en', '/')).toBe('https://globalcalcpro.com/');
    expect(buildFullCanonicalUrl('en', '/all')).toBe('https://globalcalcpro.com/');
    expect(buildFullCanonicalUrl('en', '/mortgage-calculator')).toBe('https://globalcalcpro.com/mortgage-calculator');
    expect(buildFullCanonicalUrl('he', '/')).toBe('https://globalcalcpro.com/he/all');
    expect(buildFullCanonicalUrl('he', '/mortgage-calculator')).toBe('https://globalcalcpro.com/he/mortgage-calculator');
  });

  it('extracts language from pathname defaulting unprefixed URLs to en', () => {
    expect(extractLangFromPathname('/')).toBe('en');
    expect(extractLangFromPathname('/mortgage-calculator')).toBe('en');
    expect(extractLangFromPathname('/en/mortgage-calculator')).toBe('en');
    expect(extractLangFromPathname('/he/mortgage-calculator')).toBe('he');
    expect(extractLangFromPathname('/ru/widgets')).toBe('ru');
  });

  it('strips language prefixes cleanly', () => {
    expect(stripLangPrefix('/en/all')).toEqual({ lang: 'en', subPath: '/all' });
    expect(stripLangPrefix('/he')).toEqual({ lang: 'he', subPath: '/' });
    expect(stripLangPrefix('/mortgage-calculator')).toEqual({ lang: null, subPath: '/mortgage-calculator' });
  });
});

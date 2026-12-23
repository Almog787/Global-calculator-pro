import { describe, it, expect } from 'vitest';
import { getCanonicalRedirect } from './legacyRedirects';

describe('getCanonicalRedirect', () => {
  it('redirects legacy /en, /en/, /en/all, and /all to /', () => {
    expect(getCanonicalRedirect('/en', 'en')).toBe('/');
    expect(getCanonicalRedirect('/en/', 'en')).toBe('/');
    expect(getCanonicalRedirect('/en/all', 'en')).toBe('/');
    expect(getCanonicalRedirect('/all', 'en')).toBe('/');
  });

  it('strips /en prefix from English subpages', () => {
    expect(getCanonicalRedirect('/en/mortgage-calculator', 'en')).toBe('/mortgage-calculator');
    expect(getCanonicalRedirect('/en/mortgage-calculator/', 'en')).toBe('/mortgage-calculator');
    expect(getCanonicalRedirect('/en/calculators/vat', 'en')).toBe('/calculators/vat');
    expect(getCanonicalRedirect('/en/widgets', 'en')).toBe('/widgets');
    expect(getCanonicalRedirect('/en/guides/205-55r16-vs-225-45r17', 'en')).toBe('/guides/205-55r16-vs-225-45r17');
  });

  it('routes bare non-English language roots to /<lang>/all', () => {
    expect(getCanonicalRedirect('/he', 'he')).toBe('/he/all');
    expect(getCanonicalRedirect('/he/', 'he')).toBe('/he/all');
    expect(getCanonicalRedirect('/ar', 'ar')).toBe('/ar/all');
  });

  it('keeps canonical unprefixed English and non-English localized routes untouched', () => {
    expect(getCanonicalRedirect('/', 'en')).toBeNull();
    expect(getCanonicalRedirect('/mortgage-calculator', 'en')).toBeNull();
    expect(getCanonicalRedirect('/calculators/demo-canvas-studio', 'en')).toBeNull();
    expect(getCanonicalRedirect('/he/all', 'he')).toBeNull();
    expect(getCanonicalRedirect('/he/mortgage-calculator', 'he')).toBeNull();
  });

  it('strips trailing slash on canonical subpages and resolves legacy aliases', () => {
    expect(getCanonicalRedirect('/mortgage-calculator/', 'en')).toBe('/mortgage-calculator');
    expect(getCanonicalRedirect('/percentage', 'en')).toBe('/percentage-finder');
    expect(getCanonicalRedirect('/he/percentage', 'he')).toBe('/he/percentage-finder');
    expect(getCanonicalRedirect('/pension/', 'en')).toBe('/calculators/retirement-planner');
  });
});

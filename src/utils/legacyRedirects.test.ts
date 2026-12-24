import { describe, it, expect } from 'vitest';
import { getCanonicalRedirect } from './legacyRedirects';

describe('getCanonicalRedirect', () => {
  it('routes /en, /en/, /en/all, and /all to unprefixed root / while keeping non-default roots at /<lang>/all', () => {
    expect(getCanonicalRedirect('/en', 'en')).toBe('/');
    expect(getCanonicalRedirect('/en/', 'en')).toBe('/');
    expect(getCanonicalRedirect('/en/all', 'en')).toBe('/');
    expect(getCanonicalRedirect('/all', 'en')).toBe('/');
    expect(getCanonicalRedirect('/he/', 'he')).toBe('/he/all');
    expect(getCanonicalRedirect('/ar', 'ar')).toBe('/ar/all');
  });

  it('strips /en prefix from legacy prefixed English subpages', () => {
    expect(getCanonicalRedirect('/en/mortgage-calculator', 'en')).toBe('/mortgage-calculator');
    expect(getCanonicalRedirect('/en/mortgage-calculator/', 'en')).toBe('/mortgage-calculator');
  });

  it('keeps canonical unprefixed English and prefixed non-English routes untouched', () => {
    expect(getCanonicalRedirect('/', 'en')).toBeNull();
    expect(getCanonicalRedirect('/mortgage-calculator', 'en')).toBeNull();
    expect(getCanonicalRedirect('/he/all', 'he')).toBeNull();
    expect(getCanonicalRedirect('/he/mortgage-calculator', 'he')).toBeNull();
  });

  it('strips trailing slash on canonical subpages', () => {
    expect(getCanonicalRedirect('/mortgage-calculator/', 'en')).toBe('/mortgage-calculator');
    expect(getCanonicalRedirect('/he/mortgage-calculator/', 'he')).toBe('/he/mortgage-calculator');
  });
});

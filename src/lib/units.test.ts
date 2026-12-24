import { describe, it, expect } from 'vitest';
import {
  UNIT_CATEGORIES,
  buildConversionTable,
  convertManyUnits,
  convertToBest,
  convertValue,
  getLocalizedCategoryLabel,
  getLocalizedUnitLabel,
  getUnitCategory,
  parseConversionPair,
} from './units';

describe('units engine (jonahsnider/convert)', () => {
  it('converts across length, weight, temperature, volume, time, pressure, and data', () => {
    expect(convertValue(1, 'km', 'mi')).toBeCloseTo(0.621371, 5);
    expect(convertValue(1, 'm', 'ft')).toBeCloseTo(3.28084, 4);
    expect(convertValue(1, 'kg', 'lbs')).toBeCloseTo(2.204623, 4);
    expect(convertValue(100, 'c', 'f')).toBeCloseTo(212, 4);
    expect(convertValue(0, 'c', 'k')).toBeCloseTo(273.15, 4);
    expect(convertValue(1, 'l', 'gal')).toBeCloseTo(0.264172, 5);
    expect(convertValue(2, 'h', 'min')).toBeCloseTo(120, 6);
    expect(convertValue(1, 'bar', 'psi')).toBeCloseTo(14.50377, 4);
    expect(convertValue(1024, 'kib', 'mib')).toBeCloseTo(1, 6);
  });

  it('returns best human-readable unit for scalable quantities', () => {
    const best = convertToBest(1500, 'm', 'en');
    expect(best).not.toBeNull();
    expect(best?.quantity).toBeCloseTo(1.5, 4);
    expect(best?.unit).toBe('km');

    // Temperature skips prefix auto-scaling
    expect(convertToBest(25, 'c', 'en')).toBeNull();
  });

  it('converts to multiple target units excluding source unit', () => {
    const many = convertManyUnits(1, 'm', ['m', 'cm', 'km', 'ft']);
    expect(many.map((r) => r.code)).toEqual(['cm', 'km', 'ft']);
    expect(many[0].value).toBeCloseTo(100, 6);
  });

  it('builds deterministic conversion tables and preserves pair parsing fallbacks', () => {
    const rows = buildConversionTable('length', 'km', 'mi', [1, 10]);
    expect(rows).toHaveLength(2);
    expect(rows[1].output).toBeCloseTo(6.21371, 4);

    const cat = getUnitCategory('length');
    expect(parseConversionPair('km-mi', cat)).toEqual(['km', 'mi']);
    expect(parseConversionPair('invalid', cat)).toEqual([cat.defaultFrom, cat.defaultTo]);
  });

  it('provides localized labels for all 6 supported languages', () => {
    expect(UNIT_CATEGORIES.length).toBeGreaterThanOrEqual(7);
    expect(getLocalizedUnitLabel('km', 'he')).toBe('קילומטרים');
    expect(getLocalizedUnitLabel('km', 'en')).toBe('Kilometers');
    expect(getLocalizedCategoryLabel('data', 'he')).toBe('נתונים דיגיטליים');
    expect(getLocalizedCategoryLabel('pressure', 'ru')).toBe('Давление');
  });
});

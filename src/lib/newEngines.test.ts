import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { calculateAllFormulas, calculateBodyFat, calculateMacros, calculateTDEE } from '@finegym/fitness-calc';
import { apcaContrast, compare, hex2oklch, readableColor, scale } from 'colorizr';

const require = createRequire(import.meta.url);
const { CAGR, CAPM, IAR, IRR, NPV, PI, R72, WACC } = require('@founderpath/financets') as typeof import('@founderpath/financets');

describe('New MIT calculator engines', () => {
  it('computes financial investment metrics accurately with package unit conventions', () => {
    expect(NPV(10, [-100, 60, 60])).toBeCloseTo(4.13, 1);
    expect(PI(10, [-100, 60, 60])).toBeCloseTo(1.04, 1);
    expect(IRR([-100, 60, 60])).toBeCloseTo(13.07, 1);
    expect(CAGR(100, 200, 5)).toBeCloseTo(14.87, 1);
    expect(WACC({ marketValueOfEquity: 600, marketValueOfDebt: 400, costOfEquity: 11, costOfDebt: 5.5, taxRate: 23 })).toBeCloseTo(8.3, 1);
    expect(CAPM(4.2, 1.15, 9.5) * 100).toBeCloseTo(10.295, 2);
    expect(R72(8)).toBe(9);
    expect(IAR(0.1, 0.03)).toBeCloseTo(6.8, 1);
  });

  it('computes TDEE, keto macros, US Navy body fat, and 1RM formulas', () => {
    const tdee = calculateTDEE(78, 178, 30, 'male', 'moderate');
    expect(tdee.tdee).toBeGreaterThan(2200);
    const keto = calculateMacros(78, 178, 30, 'male', 'moderate', 'keto');
    expect(keto.maintenance.fat).toBeGreaterThan(keto.maintenance.carbs);
    const bf = calculateBodyFat('male', 78, { waistCm: 84, neckCm: 38, heightCm: 178 });
    expect(bf.bodyFatPercentage).toBeGreaterThan(5);
    expect(bf.bodyFatPercentage).toBeLessThan(35);
    const oneRm = calculateAllFormulas(100, 5);
    expect(Object.keys(oneRm).length).toBe(7);
    expect(oneRm.epley).toBeGreaterThan(100);
  });

  it('computes OKLCH conversion, WCAG 2.x contrast, APCA Lc, and tonal scales', () => {
    const res = compare('#1d4ed8', '#ffffff');
    expect(res.normalAA).toBe(true);
    expect(Math.abs(apcaContrast('#1d4ed8', '#ffffff'))).toBeGreaterThan(60);
    expect(readableColor('#000000', { method: 'apca' }).toLowerCase()).toBe('#ffffff');
    expect(hex2oklch('#1d4ed8').l).toBeGreaterThan(0);
    expect(Object.keys(scale('#1d4ed8', { format: 'hex' })).length).toBe(11);
  });
});

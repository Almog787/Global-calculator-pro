import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  calculateCapRate,
  calculateMargin,
  calculateBreakEven,
  calculateAutoLoan,
  calculateCreditCardPayoff,
  calculateRoi,
  calculateRefinance,
  calculateVat,
  calculateTip,
  calculateFuelSplit,
  calculateDownloadTime,
  calculateWaterIntake,
  calculateSleepCycles,
} from './math/allCalculators';
import {
  calculateMortgage,
  calculateCompoundInterest,
  calculatePurchaseTax,
  calculateAppreciationTax,
  calculateEmployerCost,
} from './math/finance';
import { calculateBmi, calculateBmr } from './math/health';
import { solveTriangleSSS, calculateCircleSector } from './math/geometry';
import { calculateBitwise } from './math/algebraCs';
import { calculateZScore } from './math/statistics';
import { analyzeComplex } from './math/complex';

describe('QA Audit Regression Suite: Math Accuracy, Edge Cases, Security & 6-Language Parity', () => {
  describe('Verified Mathematical Formulas & Input->Output Proofs', () => {
    it('Mortgage: $300,000 @ 6% for 30y yields $1,798.65/mo', () => {
      const res = calculateMortgage(300000, 6, 30);
      expect(res.monthlyPayment).toBeCloseTo(1798.65, 2);
      expect(res.totalInterest).toBeCloseTo(347514.57, 0);
    });

    it('Compound Interest: $10,000 @ 5% monthly for 10y yields $16,470.09', () => {
      const res = calculateCompoundInterest(10000, 5, 10, 0);
      expect(res.futureValue).toBeCloseTo(16470.09, 2);
      expect(res.totalInterest).toBeCloseTo(6470.09, 2);
    });

    it('ROI & CAGR: $10,000 -> $15,000 over 2y yields 50% ROI & 22.47% CAGR', () => {
      const res = calculateRoi(10000, 15000, 2);
      expect(res.netProfit).toBe(5000);
      expect(res.roiPercentage).toBe(50);
      expect(res.annualizedRoi).toBeCloseTo(22.47, 2);
    });

    it('Margin & Markup: cost 60, revenue 150 yields $90 profit, 60% margin, 150% markup', () => {
      const res = calculateMargin(60, 150);
      expect(res.grossProfit).toBe(90);
      expect(res.margin).toBe(60);
      expect(res.markup).toBe(150);
    });

    it('Break-Even: FC 15000, P 50, VC 20 yields 500 units and 25000 revenue', () => {
      const res = calculateBreakEven(15000, 50, 20);
      expect(res.breakEvenUnits).toBe(500);
      expect(res.breakEvenRevenue).toBe(25000);
      expect(res.contributionMargin).toBe(30);
      expect(res.contributionMarginRatio).toBe(60);
    });

    it('VAT: Add 18% to 1000 -> 1180; Extract 18% from 1180 -> 1000 net + 180 VAT', () => {
      expect(calculateVat(1000, 18, false)).toEqual({ netAmount: 1000, vatAmount: 180, totalAmount: 1180 });
      expect(calculateVat(1180, 18, true)).toEqual({ netAmount: 1000, vatAmount: 180, totalAmount: 1180 });
    });

    it('BMI & BMR: Metric precision matches clinical Mifflin-St Jeor & WHO formulas', () => {
      const bmi = calculateBmi(70, 175);
      expect(bmi.bmi).toBe(22.9);
      const bmrMale = calculateBmr(70, 175, 30, 'male');
      // 10*70 + 6.25*175 - 5*30 + 5 = 700 + 1093.75 - 150 + 5 = 1648.75 -> rounded 1649
      expect(bmrMale.bmr).toBe(1649);
    });

    it('Geometry: 3-4-5 right triangle and r=10, 90° sector match exact geometry', () => {
      const tri = solveTriangleSSS(3, 4, 5);
      expect(tri).not.toBeNull();
      expect(tri!.area).toBeCloseTo(6, 4);
      expect(tri!.perimeter).toBe(12);

      const sec = calculateCircleSector(10, 90);
      expect(sec).not.toBeNull();
      expect(sec!.arcLength).toBeCloseTo(15.708, 2);
      expect(sec!.sectorArea).toBeCloseTo(78.54, 2);
    });

    it('Statistics Z-Score & Algebra Bitwise & Complex match mathematical identities', () => {
      const z = calculateZScore(115, 100, 15);
      expect(z.zScore).toBeCloseTo(1, 5);
      expect(z.probabilityLess).toBeCloseTo(0.84134, 3);

      const bw = calculateBitwise(12, 10, 8);
      expect(bw.and).toBe(8);
      expect(bw.or).toBe(14);
      expect(bw.xor).toBe(6);

      const c = analyzeComplex({ re: 3, im: 4 });
      expect(c.modulus).toBe(5);
    });

    it('Cap Rate, Auto Loan, Refinance, Credit Card, Tip, Fuel, Download, Water, Sleep formulas', () => {
      expect(calculateCapRate(500000, 48000, 12000)).toEqual({ noi: 36000, capRate: 7.2 });
      expect(calculateAutoLoan(30000, 5000, 0, 0, 50, 0)).toEqual({
        loanAmount: 25000,
        monthlyPayment: 500,
        totalInterest: 0,
        totalCost: 25000,
      });
      expect(calculateTip(100, 15, 2)).toEqual({
        tipAmount: 15,
        totalWithTip: 115,
        perPersonTip: 7.5,
        perPersonTotal: 57.5,
      });
      expect(calculateFuelSplit(200, 7.5, 6.5, 3)).toEqual({
        litersNeeded: 15,
        totalFuelCost: 97.5,
        costPerPerson: 32.5,
      });
      expect(calculateDownloadTime(100, 800)).toEqual({ totalSeconds: 1, formattedDuration: '1s' });
      expect(calculateWaterIntake(70, 30, true)).toEqual({ dailyWaterLiters: 3.3, glassesCount: 13 });
      expect(calculateSleepCycles(23, 0).recommendedWakeTimes).toEqual(['05:14', '06:44', '08:14']);
    });

    it('Israel Real Estate Tax & Employer Cost return consistent non-negative breakdowns', () => {
      const pt = calculatePurchaseTax(2_000_000, 'single_home');
      expect(pt.totalTax).toBeGreaterThan(0);
      expect(pt.effectiveTaxRate).toBeGreaterThan(0);

      const at = calculateAppreciationTax({
        purchasePrice: 1_500_000,
        sellingPrice: 2_500_000,
        purchaseYear: 2010,
        sellingYear: 2026,
        renovationExpenses: 50_000,
        isSingleHomeExempt: false,
      });
      expect(at.netAppreciation).toBe(950_000);
      expect(at.totalTax).toBeGreaterThan(0);

      const ec = calculateEmployerCost({
        grossSalary: 20_000,
        studyFundEmployerPercent: 7.5,
        creditPoints: 2.25,
        pensionEmployerPercent: 6.5,
        severancePercent: 8.33,
      });
      expect(ec.totalEmployerCost).toBeGreaterThan(20_000);
      expect(ec.netSalary).toBeLessThan(20_000);
    });
  });

  describe('Zero, Negative & Extreme Edge Cases', () => {
    it('handles zero, negative, and NaN inputs safely without Infinity/NaN crashes', () => {
      expect(calculateRefinance(0, 5, 20, 3, 20, 2000)).toEqual({
        monthlySavings: 0,
        lifetimeSavings: 0,
        breakEvenMonths: 0,
      });
      expect(calculateWaterIntake(-70, -30, false)).toEqual({ dailyWaterLiters: 0, glassesCount: 0 });
      expect(calculateCreditCardPayoff(0, 18, 100)).toEqual({ monthsToPayoff: 0, totalInterest: 0, totalPaid: 0 });
      expect(calculateCreditCardPayoff(1000, 0, -50)).toEqual({ monthsToPayoff: 0, totalInterest: 0, totalPaid: 0 });
      expect(calculateVat(-500, 18, false)).toEqual({ netAmount: 0, vatAmount: 0, totalAmount: 0 });
      expect(calculateDownloadTime(100, 0)).toEqual({ totalSeconds: 0, formattedDuration: '0s' });
      expect(calculateBreakEven(10000, 20, 25).breakEvenUnits).toBe(0);
    });
  });

  describe('Static Security, Contrast & 6-Language Localization Invariants', () => {
    const rootDir = process.cwd();

    function walkSrc(dir: string): string[] {
      const files: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...walkSrc(full));
        else if (full.endsWith('.ts') || full.endsWith('.tsx')) files.push(full);
      }
      return files;
    }

    const srcFiles = walkSrc(path.join(rootDir, 'src'));

    it('contains zero unsafe DOM injection, eval, or blocking window.alert calls', () => {
      for (const file of srcFiles) {
        if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) continue;
        const content = fs.readFileSync(file, 'utf8');
        expect(content, `Unsafe pattern in ${file}`).not.toMatch(
          /dangerouslySetInnerHTML|\.innerHTML\s*=|\beval\s*\(|window\.alert\s*\(/
        );
      }
    });

    it('every component defining localDict supports Russian (ru) alongside en/he/es/fr/ar', () => {
      for (const file of srcFiles) {
        if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) continue;
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('localDict')) {
          expect(content, `Missing ru translation block in ${file}`).toMatch(/\bru\s*:/);
        }
      }
    });

    it('every hardcoded dark bg-stone-900 card avoids illegible text-stone-900 headings', () => {
      const calcDir = path.join(rootDir, 'src/pages/calculators');
      for (const f of fs.readdirSync(calcDir).filter((x) => x.endsWith('.tsx'))) {
        const txt = fs.readFileSync(path.join(calcDir, f), 'utf8');
        const classMatches = txt.matchAll(/className\s*=\s*["']([^"'\n]+)["']/g);
        for (const m of classMatches) {
          const cls = m[1];
          const hasUnconditionalDarkBg = /(?:^|\s)bg-stone-900(?:\s|$)/.test(cls);
          const hasUninvertedDarkText = /(?:^|\s)text-stone-900(?:\s|$)/.test(cls) && !cls.includes('dark:text-');
          expect(hasUnconditionalDarkBg && hasUninvertedDarkText, `Low contrast class combo in ${f}: ${cls}`).toBe(false);
        }
      }
    });

    it('SEO.tsx stamps data-rh="true" on managed React 19 head tags so static cleanup preserves canonical and OG tags', () => {
      const seoSource = fs.readFileSync(path.join(rootDir, 'src/components/SEO.tsx'), 'utf8');
      expect(seoSource).toContain('<link data-rh="true" rel="canonical"');
      expect(seoSource).toContain('<meta data-rh="true" property="og:title"');
      expect(seoSource).toContain('<link data-rh="true" rel="alternate"');
    });
  });
});

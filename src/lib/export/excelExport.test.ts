import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  exportMortgageToExcel,
  exportCompoundToExcel,
  exportTableToExcel,
  sanitizeExcelCell,
  sanitizeExcelRows,
} from './excelExport';
import { buildXlsxBytes, downloadExcelWorkbook, readFirstXlsxSheet } from './xlsxCore';

vi.mock('./xlsxCore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./xlsxCore')>();
  return {
    ...actual,
    downloadExcelWorkbook: vi.fn().mockResolvedValue(undefined),
  };
});

describe('Excel Export Utility & Formula Injection Security', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Security Sanitization (CWE-1236 Formula Injection)', () => {
    it('should sanitize dangerous leading formula characters', () => {
      expect(sanitizeExcelCell('=SUM(A1:A10)')).toBe("'=SUM(A1:A10)");
      expect(sanitizeExcelCell('+cmd|/C calc')).toBe("'+cmd|/C calc");
      expect(sanitizeExcelCell('-100')).toBe("'-100");
      expect(sanitizeExcelCell('@SUM(1+1)')).toBe("'@SUM(1+1)");
      expect(sanitizeExcelCell('|calc.exe')).toBe("'|calc.exe");
      expect(sanitizeExcelCell('\t=cmd')).toBe("'\t=cmd");
    });

    it('should preserve safe non-formula strings and numbers', () => {
      expect(sanitizeExcelCell('Safe Text')).toBe('Safe Text');
      expect(sanitizeExcelCell(12345)).toBe(12345);
      expect(sanitizeExcelCell(true)).toBe(true);
      expect(sanitizeExcelCell(null)).toBe(null);
      expect(sanitizeExcelCell(undefined)).toBe(undefined);
    });

    it('should sanitize full 2D array of rows', () => {
      const dirtyRows = [
        ['=cmd|calc', 'Safe Header', 100],
        ['@malicious', '+dangerous', 'Normal'],
      ];
      const cleaned = sanitizeExcelRows(dirtyRows);
      expect(cleaned).toEqual([
        ["'=cmd|calc", 'Safe Header', 100],
        ["'@malicious", "'+dangerous", 'Normal'],
      ]);
    });
  });

  describe('Pure JSZip OOXML .xlsx Round-Trip', () => {
    it('writes and reads back Hebrew, numbers, booleans, XML chars, and blocks unsafe keys', async () => {
      const bytes = await buildXlsxBytes([
        {
          name: 'Summary: 2026/Q4',
          rows: [
            ['Name', 'Amount', 'Active', '__proto__'],
            ['משכנתא & ביטוח <A>', 5558, true, '=EVIL()'],
            ['Savings', 12000.5, false, 'Safe'],
          ],
          colWidths: [25, 15, 10, 18],
        },
        {
          name: 'Summary: 2026/Q4',
          rows: [['Duplicate sheet name handled']],
        },
      ]);

      expect(bytes.byteLength).toBeGreaterThan(200);
      const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const rows = await readFirstXlsxSheet(ab);

      expect(rows).toHaveLength(2);
      expect(rows[0].Name).toBe('משכנתא & ביטוח <A>');
      expect(rows[0].Amount).toBe(5558);
      expect(rows[0].Active).toBe(true);
      expect(rows[0].col_4).toBe("'=EVIL()");
      expect(Object.prototype.hasOwnProperty.call(rows[0], '__proto__')).toBe(false);
      expect(rows[1].Name).toBe('Savings');
      expect(rows[1].Amount).toBe(12000.5);
      expect(rows[1].Active).toBe(false);
    });
  });

  it('should generate and download mortgage excel file with summary and schedule sheets', () => {
    exportMortgageToExcel({
      principal: 1000000,
      rate: 4.5,
      years: 25,
      monthlyPayment: 5558,
      totalInterest: 667490,
      currencySymbol: '₪',
      lang: 'he',
      schedule: [
        { period: 1, payment: 5558, principal: 1808, interest: 3750, balance: 998192, cumulativeInterest: 3750 },
        { period: 2, payment: 5558, principal: 1815, interest: 3743, balance: 996377, cumulativeInterest: 7493 },
      ],
    });

    expect(downloadExcelWorkbook).toHaveBeenCalledTimes(1);
    const [sheets, filename] = vi.mocked(downloadExcelWorkbook).mock.calls[0];
    expect(sheets).toHaveLength(2);
    expect(filename).toContain('דוח_משכנתא_1000000');
  });

  it('should generate and download compound interest excel file', () => {
    exportCompoundToExcel({
      principal: 50000,
      rate: 8,
      years: 15,
      contribution: 1500,
      futureValue: 663456,
      totalContributions: 320000,
      totalInterest: 343456,
      currencySymbol: '$',
      lang: 'en',
      schedule: [
        { year: 1, contributions: 68000, interest: 4500, total: 72500 },
        { year: 2, contributions: 86000, interest: 10200, total: 96200 },
      ],
    });

    expect(downloadExcelWorkbook).toHaveBeenCalledTimes(1);
    const [sheets, filename] = vi.mocked(downloadExcelWorkbook).mock.calls[0];
    expect(sheets).toHaveLength(2);
    expect(filename).toContain('Compound_Interest_15Y');
  });

  it('should export generic tabular data to excel via xlsxCore', () => {
    exportTableToExcel(
      ['Header 1', 'Header 2'],
      [['=calc()', 100], ['Row 2 Col 1', 200]],
      'CustomReport.xlsx'
    );

    expect(downloadExcelWorkbook).toHaveBeenCalledWith(
      [
        {
          name: 'Sheet1',
          rows: [
            ['Header 1', 'Header 2'],
            ['=calc()', 100],
            ['Row 2 Col 1', 200],
          ],
        },
      ],
      'CustomReport.xlsx'
    );
  });
});

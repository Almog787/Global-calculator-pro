import { describe, it, expect } from 'vitest';
import { exportMortgageToPdf, exportTableReportToPdf, exportUnitTableToPdf } from './pdfExport';

describe('pdfExport (lazy jsPDF + jsPDF-AutoTable)', () => {
  it('exposes async lazy-loaded PDF exporter helpers', () => {
    expect(typeof exportTableReportToPdf).toBe('function');
    expect(typeof exportMortgageToPdf).toBe('function');
    expect(typeof exportUnitTableToPdf).toBe('function');
  });
});

import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { findPhoneNumbersInText, parsePhoneNumberFromString } from 'libphonenumber-js';
import { parseCsvToTable } from './dataLab/csvParser';
import { formatBytes, isWinAnsiSafe, parsePageRange, safePdfBaseName } from './pdfToolkitHelpers';

describe('pdfToolkitHelpers', () => {
  it('parses page ranges, single pages, reversed ranges, and deduplicates cleanly', () => {
    expect(parsePageRange('1-3, 5, 3, 99', 6)).toEqual([0, 1, 2, 4]);
    expect(parsePageRange('4-2', 5)).toEqual([1, 2, 3]);
    expect(parsePageRange('', 3)).toEqual([0, 1, 2]);
    expect(parsePageRange('abc, 0', 4)).toEqual([]);
  });

  it('checks WinAnsi/ASCII safety for built-in PDF Helvetica watermarks', () => {
    expect(isWinAnsiSafe('CONFIDENTIAL 2026 - DRAFT')).toBe(true);
    expect(isWinAnsiSafe('סודי')).toBe(false);
    expect(isWinAnsiSafe('Черновик')).toBe(false);
  });

  it('formats bytes and sanitizes output PDF filenames', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(safePdfBaseName('report 2026!.pdf')).toBe('report_2026');
  });
});

describe('pdf-lib local document operations', () => {
  it('creates, merges, extracts, rotates, watermarks, and updates metadata on PDFs', async () => {
    const docA = await PDFDocument.create();
    docA.addPage([400, 600]);
    docA.addPage([400, 600]);
    const bytesA = await docA.save();

    const docB = await PDFDocument.create();
    docB.addPage([500, 500]);
    const bytesB = await docB.save();

    // Merge
    const merged = await PDFDocument.create();
    for (const srcBytes of [bytesA, bytesB]) {
      const src = await PDFDocument.load(srcBytes);
      const copied = await merged.copyPages(src, src.getPageIndices());
      copied.forEach((p) => merged.addPage(p));
    }
    expect(merged.getPageCount()).toBe(3);

    // Rotate page 1 by 90 degrees
    const firstPage = merged.getPage(0);
    firstPage.setRotation(degrees(90));
    expect(firstPage.getRotation().angle).toBe(90);

    // Watermark (ASCII Helvetica)
    const font = await merged.embedFont(StandardFonts.HelveticaBold);
    firstPage.drawText('DRAFT', {
      x: 50,
      y: 100,
      size: 32,
      font,
      color: rgb(0.2, 0.2, 0.2),
      opacity: 0.25,
      rotate: degrees(40),
    });

    // Metadata
    merged.setTitle('Quarterly Report');
    merged.setAuthor('GlobalCalc Pro');
    merged.setSubject('Test');
    merged.setKeywords(['finance', 'pdf']);

    const savedBytes = await merged.save();
    const reloaded = await PDFDocument.load(savedBytes);
    expect(reloaded.getPageCount()).toBe(3);
    expect(reloaded.getTitle()).toBe('Quarterly Report');
    expect(reloaded.getAuthor()).toBe('GlobalCalc Pro');

    // Extract pages 2 and 3
    const extracted = await PDFDocument.create();
    const subset = await extracted.copyPages(reloaded, parsePageRange('2-3', reloaded.getPageCount()));
    subset.forEach((p) => extracted.addPage(p));
    expect(extracted.getPageCount()).toBe(2);
  });
});

describe('libphonenumber-js validation, formatting & extraction', () => {
  it('validates and formats Israeli and US numbers to E.164 and RFC 3966 URI', () => {
    const il = parsePhoneNumberFromString('050-123-4567', 'IL');
    expect(il?.isValid()).toBe(true);
    expect(il?.number).toBe('+972501234567');
    expect(il?.getURI()).toBe('tel:+972501234567');

    const us = parsePhoneNumberFromString('+1 (415) 555-2671', 'US');
    expect(us?.isValid()).toBe(true);
    expect(us?.number).toBe('+14155552671');
    expect(us?.formatInternational()).toBe('+1 415 555 2671');

    const invalid = parsePhoneNumberFromString('12345', 'US');
    expect(invalid?.isValid() ?? false).toBe(false);
  });

  it('extracts international phone numbers from free-form text', () => {
    const text = 'Reach Alice at 050-123-4567 or US office +1 415 555 2671, London +44 20 7946 0958.';
    const matches = findPhoneNumbersInText(text, 'IL');
    const e164s = matches.map((m) => m.number.number);
    expect(e164s).toContain('+972501234567');
    expect(e164s).toContain('+14155552671');
    expect(e164s).toContain('+442079460958');
  });
});

describe('papaparse-backed RFC 4180 csvParser', () => {
  it('parses quoted commas, escaped quotes, multiline fields, and UTF-8 BOM', () => {
    const csv = '\uFEFFid,name,note,amount\n1,"Cohen, Alex","Line 1\nLine ""2""",42.5\n2,Dana,"Plain, note",100\n';
    const parsed = parseCsvToTable(csv);
    expect(parsed.columns).toEqual(['id', 'name', 'note', 'amount']);
    expect(parsed.types).toEqual(['INTEGER', 'TEXT', 'TEXT', 'REAL']);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0][1]).toBe('Cohen, Alex');
    expect(parsed.rows[0][2]).toBe('Line 1\nLine "2"');
    expect(parsed.rows[0][3]).toBe(42.5);
    expect(parsed.warnings).toBeUndefined();
  });

  it('auto-detects semicolon delimiters and surfaces warnings for malformed quotes', () => {
    const semi = 'city;pop\nTel Aviv;470000\nHaifa;290000';
    const parsedSemi = parseCsvToTable(semi);
    expect(parsedSemi.delimiter).toBe(';');
    expect(parsedSemi.rows[0]).toEqual(['Tel Aviv', 470000]);

    const broken = 'name,note\nAlice,"unterminated quote\nBob,ok';
    const parsedBroken = parseCsvToTable(broken);
    expect(parsedBroken.warnings?.length).toBeGreaterThan(0);
  });
});

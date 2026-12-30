import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import {
  analyzePolygonCoords,
  calculatePointDistance,
  parseCoordLines,
} from '../geo/turfEngine';
import { calculateFlightRoute, MAJOR_AIRPORTS } from '../geo/airports';
import {
  convertGregorianToLunar,
  convertLunarToGregorian,
} from '../time/lunarCalendar';
import { buildZipBlob } from '../export/zipBundle';
import { extractReceiptData } from '../ocr/receiptParser';

describe('turfEngine (turfjs modular GIS)', () => {
  it('parses valid coordinate lines and ignores invalid entries', () => {
    const raw = `
      32.0853, 34.7818
      bad line
      95.0, 34.0
      32.0853 34.7918; 32.0753, 34.7918
    `;
    const coords = parseCoordLines(raw);
    expect(coords).toHaveLength(3);
    expect(coords[0]).toEqual({ lat: 32.0853, lng: 34.7818 });
  });

  it('returns invalid result for fewer than 3 polygon vertices', () => {
    const res = analyzePolygonCoords([
      { lat: 32.08, lng: 34.78 },
      { lat: 32.09, lng: 34.79 },
    ]);
    expect(res.valid).toBe(false);
    expect(res.areaM2).toBe(0);
    expect(res.centroid).toBeNull();
  });

  it('computes accurate polygon area, perimeter, centroid, bbox, and buffer', () => {
    const square = [
      { lat: 32.0, lng: 34.8 },
      { lat: 32.0, lng: 34.81 },
      { lat: 32.01, lng: 34.81 },
      { lat: 32.01, lng: 34.8 },
    ];
    const res = analyzePolygonCoords(square, 100);
    expect(res.valid).toBe(true);
    // ~942m x ~1112m ≈ 1.047 km² ≈ 1,047,000 m²
    expect(res.areaM2).toBeGreaterThan(950_000);
    expect(res.areaM2).toBeLessThan(1_150_000);
    expect(res.areaDunam).toBeCloseTo(res.areaM2 / 1000, 1);
    expect(res.areaHectares).toBeCloseTo(res.areaM2 / 10_000, 2);
    expect(res.areaAcres).toBeCloseTo(res.areaM2 / 4046.8564224, 2);
    expect(res.perimeterMeters).toBeGreaterThan(3900);
    expect(res.perimeterMeters).toBeLessThan(4300);
    expect(res.edgeLengthsMeters).toHaveLength(4);
    expect(res.centroid?.lat).toBeCloseTo(32.005, 3);
    expect(res.centroid?.lng).toBeCloseTo(34.805, 3);
    expect(res.bbox).not.toBeNull();
    expect(res.bufferedGeojson).not.toBeNull();
    expect(res.bufferAreaKm2).not.toBeNull();
    expect(res.bufferAreaKm2!).toBeGreaterThan(res.areaKm2);
    expect(res.normalizedPoints).toHaveLength(4);
  });

  it('calculates point-to-point distance across km, miles, nautical miles, and meters', () => {
    const dist = calculatePointDistance(
      { lat: 32.0114, lng: 34.8867 }, // TLV
      { lat: 51.47, lng: -0.4543 } // LHR
    );
    expect(dist.km).toBeGreaterThan(3550);
    expect(dist.km).toBeLessThan(3630);
    expect(dist.miles).toBeCloseTo(dist.km * 0.621371192, 0);
    expect(dist.nauticalMiles).toBeCloseTo(dist.km * 0.539956803, 0);
    expect(dist.meters).toBeGreaterThan(3_550_000);
  });
});

describe('airports (curated international hubs + flight route engine)', () => {
  it('contains 48 unique international airport hubs', () => {
    expect(MAJOR_AIRPORTS).toHaveLength(48);
    const uniqueIata = new Set(MAJOR_AIRPORTS.map((a) => a.iata));
    expect(uniqueIata.size).toBe(48);
  });

  it('calculates TLV-JFK great circle distance, wind bias, TZ diff, and CO2', () => {
    const westbound = calculateFlightRoute('TLV', 'JFK', 880, '2026-07-15');
    const eastbound = calculateFlightRoute('JFK', 'TLV', 880, '2026-07-15');

    expect(westbound).not.toBeNull();
    expect(eastbound).not.toBeNull();
    expect(westbound!.distanceKm).toBeGreaterThan(9050);
    expect(westbound!.distanceKm).toBeLessThan(9200);
    expect(westbound!.directionHint).toBe('westbound');
    expect(eastbound!.directionHint).toBe('eastbound');
    expect(westbound!.estimatedMinutes).toBeGreaterThan(eastbound!.estimatedMinutes);
    expect(westbound!.timezoneDiffHours).toBe(-7);
    expect(eastbound!.timezoneDiffHours).toBe(7);
    expect(westbound!.co2KgPerPassenger).toBeGreaterThan(800);
  });

  it('returns null for unknown IATA codes', () => {
    expect(calculateFlightRoute('TLV', 'ZZZ')).toBeNull();
    expect(calculateFlightRoute('XXX', 'JFK')).toBeNull();
  });
});

describe('lunarCalendar (lunar-typescript bidirectional conversion)', () => {
  it('converts 2026-12-30 to Chinese Lunar date with zodiac, element, and solar terms', () => {
    const res = convertGregorianToLunar('2026-12-30');
    expect(res).not.toBeNull();
    expect(res!.lunarYear).toBe(2026);
    expect(res!.lunarMonth).toBe(11);
    expect(res!.lunarDay).toBe(22);
    expect(res!.isLeapMonth).toBe(false);
    expect(res!.zodiacKey).toBe('horse');
    expect(res!.prevSolarTerm.nameCn.length).toBeGreaterThan(0);
    expect(res!.nextSolarTerm.nameCn.length).toBeGreaterThan(0);
    expect(res!.upcomingZodiacYears).toContain(2026);
  });

  it('round-trips lunar to gregorian conversion accurately', () => {
    const fromLunar = convertLunarToGregorian(2026, 11, 22, false);
    expect(fromLunar).not.toBeNull();
    expect(fromLunar!.gregorianIso).toBe('2026-12-30');
  });

  it('rejects out-of-range dates and invalid formats', () => {
    expect(convertGregorianToLunar('1899-05-01')).toBeNull();
    expect(convertGregorianToLunar('2105-01-01')).toBeNull();
    expect(convertGregorianToLunar('not-a-date')).toBeNull();
    expect(convertLunarToGregorian(1850, 1, 1)).toBeNull();
  });
});

describe('zipBundle (jszip packaging)', () => {
  it('builds a valid zip archive and sanitizes unsafe paths', async () => {
    const blob = await buildZipBlob([
      { filename: '/summary.json', content: JSON.stringify({ ok: true }) },
      { filename: '../nested/report.txt', content: 'hello archive' },
    ]);
    expect(blob.size).toBeGreaterThan(0);

    const buf = await blob.arrayBuffer();
    const loaded = await JSZip.loadAsync(buf);
    const names = Object.keys(loaded.files);
    expect(names).toContain('summary.json');
    expect(names).toContain('nested/report.txt');
    expect(await loaded.file('nested/report.txt')!.async('string')).toBe('hello archive');
  });
});

describe('receiptParser (deterministic OCR field extraction)', () => {
  it('extracts amounts, max, sum, dates, emails, and counts', () => {
    const sample = `
      Invoice Date: 2026-12-30
      Support: billing@example.com
      Subtotal $120.50
      Tax $20.50
      Total $141.00
    `;
    const parsed = extractReceiptData(sample);
    expect(parsed.amounts).toEqual([120.5, 20.5, 141]);
    expect(parsed.maxAmount).toBe(141);
    expect(parsed.sumAmounts).toBe(282);
    expect(parsed.dates).toContain('2026-12-30');
    expect(parsed.emails).toContain('billing@example.com');
    expect(parsed.lineCount).toBe(5);
    expect(parsed.wordCount).toBeGreaterThan(8);
  });

  it('handles empty input gracefully', () => {
    const parsed = extractReceiptData('   ');
    expect(parsed).toEqual({
      amounts: [],
      maxAmount: null,
      sumAmounts: 0,
      dates: [],
      emails: [],
      lineCount: 0,
      wordCount: 0,
    });
  });
});

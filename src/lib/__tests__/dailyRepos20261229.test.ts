import { describe, it, expect } from 'vitest';
import {
  encodeCompressedState,
  decodeCompressedState,
  buildCompressedShareUrl,
  compressForStorage,
  decompressFromStorage,
} from '../urlCompression';
import { computeSemanticDiff } from '../algorithms/semanticDiff';
import { analyzeReadability } from '../text/readability';
import {
  computeTimezoneOverlapGrid,
  generateRecurringOccurrences,
} from '../time/timezonePlanner';

describe('2026-12-29 Repository Integrations', () => {
  describe('lz-string URL & Storage Compression', () => {
    it('round-trips structured calculator state safely', () => {
      const payload = { amount: 450000, rate: 4.35, city: 'Tel Aviv', items: [1, 2, 3] };
      const encoded = encodeCompressedState(payload);
      expect(encoded).toBeTruthy();
      expect(typeof encoded).toBe('string');

      const decoded = decodeCompressedState<typeof payload>(encoded);
      expect(decoded).toEqual(payload);
    });

    it('strips prototype-pollution keys on decode', () => {
      const rawJson = '{"ok":true,"__proto__":{"polluted":true},"constructor":{"bad":1}}';
      // Build encoded string manually via buildCompressedShareUrl with a clean wrapper or raw object
      const encoded = encodeCompressedState(JSON.parse(rawJson));
      const decoded = decodeCompressedState<Record<string, unknown>>(encoded);
      expect(decoded).toEqual({ ok: true });
      expect(Object.prototype.hasOwnProperty.call(decoded || {}, '__proto__')).toBe(false);
    });

    it('returns null for corrupt or oversized tokens and builds clean ?z= URLs', () => {
      expect(decodeCompressedState('!@#not-valid')).toBeNull();
      expect(decodeCompressedState('')).toBeNull();
      const url = buildCompressedShareUrl('https://globalcalcpro.com/calculators/text-diff-tool?z=old', {
        a: 'hello',
        b: 'world',
      });
      expect(url.startsWith('https://globalcalcpro.com/calculators/text-diff-tool?z=')).toBe(true);
      expect(url).not.toContain('z=old');
    });

    it('round-trips UTF-16 compressed local storage payloads', () => {
      const saved = compressForStorage({ rows: ['A', 'B'], active: true });
      expect(saved).toBeTruthy();
      expect(decompressFromStorage(saved)).toEqual({ rows: ['A', 'B'], active: true });
    });
  });

  describe('diff-match-patch Semantic & Patch Diff Engine', () => {
    it('computes inline character segments, similarity percentage, and unified patch', () => {
      const res = computeSemanticDiff(
        'Interest rate is 4.5% for 20 years.',
        'Interest rate is 4.2% for 25 years.'
      );
      expect(res.addedChars).toBeGreaterThan(0);
      expect(res.removedChars).toBeGreaterThan(0);
      expect(res.similarityPercent).toBeGreaterThan(75);
      expect(res.similarityPercent).toBeLessThan(100);
      expect(res.unifiedPatch).toContain('@@');
      expect(res.segments.some((s) => s.op === 1)).toBe(true);
      expect(res.segments.some((s) => s.op === -1)).toBe(true);
    });

    it('reports 100% similarity for identical inputs', () => {
      const res = computeSemanticDiff('GlobalCalcPro', 'GlobalCalcPro');
      expect(res.similarityPercent).toBe(100);
      expect(res.levenshtein).toBe(0);
      expect(res.unifiedPatch).toBe('');
    });
  });

  describe('words/syllable Readability Analyzer', () => {
    it('scores clear plain English higher on Flesch Reading Ease than dense academic prose', () => {
      const simple =
        'Save money every week. Small steps add up fast over time. Keep a simple budget you can check each month.';
      const academic =
        'Macroeconomic stabilization necessitates countercyclical fiscal consolidation alongside institutional accountability and quantitative methodological transparency.';

      const simpleReport = analyzeReadability(simple);
      const academicReport = analyzeReadability(academic);

      expect(simpleReport.words).toBeGreaterThan(15);
      expect(simpleReport.fleschReadingEase).toBeGreaterThan(academicReport.fleschReadingEase);
      expect(academicReport.fleschKincaidGrade).toBeGreaterThan(simpleReport.fleschKincaidGrade);
      expect(academicReport.polysyllables).toBeGreaterThan(5);
      expect(academicReport.topComplexWords.length).toBeGreaterThan(0);
    });

    it('flags long sentences and handles empty strings safely', () => {
      const emptyReport = analyzeReadability('   ');
      expect(emptyReport.words).toBe(0);
      expect(emptyReport.fleschReadingEase).toBe(0);

      const longSentence =
        'This overly elongated sentence intentionally accumulates twenty-two distinct English words so the readability analyzer flags its length clearly for writers and editors.';
      const report = analyzeReadability(longSentence);
      expect(report.longSentencesCount).toBe(1);
      expect(report.readingTimeSeconds).toBeGreaterThanOrEqual(1);
    });
  });

  describe('@lbd-sh/date-tz + rrule-temporal Timezone & Schedule Planner', () => {
    it('computes a 24-hour overlap grid across multiple cities', () => {
      const grid = computeTimezoneOverlapGrid('2026-06-15', 'Asia/Jerusalem', [
        'Europe/London',
        'America/New_York',
      ]);
      expect(grid).toHaveLength(24);
      expect(grid.some((slot) => slot.allCore)).toBe(true);
      const slot16 = grid[16]; // 16:00 Tel Aviv => 14:00 London => 09:00 New York (DST active in June)
      expect(slot16.allCore).toBe(true);
      expect(slot16.cities.find((c) => c.tz === 'America/New_York')?.formattedTime).toBe('09:00');
      expect(slot16.cities.find((c) => c.tz === 'Europe/London')?.formattedTime).toBe('14:00');
    });

    it('generates RFC 5545 recurring dates and valid .ics VCALENDAR output', () => {
      const result = generateRecurringOccurrences(
        {
          startDateIso: '2026-12-29',
          startTime: '16:00',
          baseTz: 'Asia/Jerusalem',
          freq: 'WEEKLY',
          interval: 1,
          count: 4,
          byDay: ['TU'],
          durationMinutes: 45,
          eventTitle: 'Weekly Product Sync',
        },
        ['America/New_York', 'Europe/London']
      );

      expect(result.occurrences).toHaveLength(4);
      expect(result.rruleString).toContain('RRULE:FREQ=WEEKLY');
      expect(result.icsContent).toContain('BEGIN:VCALENDAR');
      expect(result.icsContent).toContain('BEGIN:VEVENT');
      expect(result.icsContent).toContain('SUMMARY:Weekly Product Sync');
      expect(result.icsContent).toContain('END:VCALENDAR');
    });
  });
});

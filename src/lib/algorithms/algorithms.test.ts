import { describe, it, expect } from 'vitest';
import {
  solve1DCuttingStock,
  solve2DSheetPacking,
  solve3DBinPacking,
  solvePrintSheetLayout,
} from './packing';
import {
  normalizeForMatching,
  levenshteinDistance,
  findFuzzyDuplicates,
  computeLineDiff,
  summarizeTextRank,
} from './textAnalysis';
import {
  haversineKm,
  optimizeTspRoute,
  analyzeDependenciesTopo,
} from './graphs';
import {
  extractDominantPaletteKMeans,
  freqToNoteInfo,
  detectPitchAutocorrelation,
} from './mediaAudio';
import {
  solveShiftRoster,
  solveSudoku,
  generateSudoku,
  generateWordSearch,
} from './cspPuzzles';

describe('Algorithmic Engines Suite', () => {
  describe('Packing & Cutting Stock Algorithms', () => {
    it('solve1DCuttingStock respects kerf and trim margin and detects oversized unplaced parts', () => {
      const res = solve1DCuttingStock(
        600,
        5,
        [
          { id: 'p1', label: 'Rail', length: 280, qty: 2 },
          { id: 'p2', label: 'Long', length: 700, qty: 1 },
        ],
        10
      );

      // Usable stock = 600 - 20 = 580. Two rails = 280 + 5 kerf + 280 = 565 <= 580 -> 1 bar
      expect(res.bars.length).toBe(1);
      expect(res.bars[0].segments.length).toBe(2);
      expect(res.totalUsedLength).toBe(560);
      expect(res.unplaced.length).toBe(1);
      expect(res.unplaced[0].reason).toBe('exceeds_stock');
    });

    it('solve2DSheetPacking respects grain rotation lock (canRotate: false) and guillotine cuts', () => {
      const res = solve2DSheetPacking(
        2440,
        1220,
        4,
        5,
        [
          { id: 'a', label: 'Door', width: 1300, height: 600, qty: 2, canRotate: false },
          { id: 'b', label: 'BadGrain', width: 600, height: 1500, qty: 1, canRotate: false },
        ]
      );

      // Usable height = 1220 - 10 = 1210 >= 600 + 4 + 600 = 1204 -> fits 2 stacked Doors on 1 sheet!
      // BadGrain (height 1500 > usable 1210) cannot rotate so unplaced.
      expect(res.sheets.length).toBe(1);
      expect(res.sheets[0].placements.every((p) => !p.rotated)).toBe(true);
      expect(res.unplaced.length).toBe(1);
      expect(res.unplaced[0].id).toBe('b');
      expect(res.edgeBandingLength).toBe(2 * (2 * (1300 + 600)));
    });

    it('solve3DBinPacking respects fragileUprightOnly and maxWeight limits', () => {
      const res = solve3DBinPacking(
        { length: 50, width: 40, height: 30, maxWeight: 15 },
        [
          { id: 'box1', label: 'Glass', length: 20, width: 20, height: 40, weight: 5, qty: 1, fragileUprightOnly: true },
          { id: 'box2', label: 'Heavy1', length: 20, width: 20, height: 20, weight: 10, qty: 1 },
          { id: 'box3', label: 'Heavy2', length: 20, width: 20, height: 20, weight: 10, qty: 1 },
        ]
      );

      // Glass has height 40 > container height 30 and is upright-only -> cannot rotate to fit
      expect(res.unplaced.some((u) => u.id === 'box1' && u.reason === 'no_space')).toBe(true);
      // Heavy1 placed (weight 10 <= 15), Heavy2 exceeds maxWeight 15 -> weight_limit
      expect(res.placed.length).toBe(1);
      expect(res.unplaced.some((u) => u.id === 'box3' && u.reason === 'weight_limit')).toBe(true);
    });

    it('solvePrintSheetLayout lays out stickers across pages with gaps and margins', () => {
      const res = solvePrintSheetLayout(
        210,
        297,
        10,
        4,
        [{ id: 'lbl', label: 'Logo', widthMm: 60, heightMm: 40, qty: 30 }],
        true
      );
      const totalPlaced = res.sheets.reduce((s, sh) => s + sh.placements.length, 0);
      expect(totalPlaced).toBe(30);
      expect(res.sheets.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Text Analysis, Diff & Levenshtein Deduplication', () => {
    it('strips Hebrew niqqud and Arabic diacritics and clusters fuzzy duplicates', () => {
      const stripped = normalizeForMatching('שָׁלוֹם עוֹלָם');
      expect(stripped).toBe('שלום עולם');
      expect(levenshteinDistance('kitten', 'sitting')).toBe(3);

      const res = findFuzzyDuplicates(
        ['David Cohen', 'Dvid Cohen', 'Sarah Levi', 'יוֹסִי כֹּהֵן', 'יוסי כהן'],
        75
      );
      expect(res.uniqueCount).toBe(3);
      expect(res.clusters.length).toBe(2);
    });

    it('computes accurate line-level LCS diff', () => {
      const diff = computeLineDiff('alpha\nbeta\ngamma', 'alpha\nBETA\ngamma\ndelta', {
        ignoreCase: false,
      });
      expect(diff.unchanged).toBe(2);
      expect(diff.removed).toBe(1);
      expect(diff.added).toBe(2);

      const diffCase = computeLineDiff('alpha\nbeta', 'ALPHA\nbeta', { ignoreCase: true });
      expect(diffCase.added).toBe(0);
      expect(diffCase.removed).toBe(0);
    });

    it('extracts ranked sentences and keywords via TextRank in English and Hebrew', () => {
      const enText =
        'Client-side algorithms run directly inside modern browsers without backend servers. ' +
        'Local browser computation preserves user privacy because sensitive text never leaves the device. ' +
        'Sorting groceries takes two minutes. ' +
        'Privacy and offline execution make client-side browser tools fast and reliable for users.';

      const res = summarizeTextRank(enText, 2);
      expect(res.allSentenceCount).toBe(4);
      expect(res.sentences.length).toBe(2);
      expect(res.keywords.length).toBeGreaterThan(0);

      const heText =
        'אלגוריתמים מתמטיים רצים ישירות בדפדפן ללא שרת מרוחק. ' +
        'עיבוד מקומי בדפדפן שומר על פרטיות המשתמש ומונע העלאת מידע רגיש לענן. ' +
        'כך הדפדפן מספק חוויית עבודה מהירה ופרטית גם ללא חיבור רשת.';
      const heRes = summarizeTextRank(heText, 2);
      expect(heRes.sentences.length).toBe(2);
      expect(heRes.keywords.length).toBeGreaterThan(0);
    });
  });

  describe('Graph & Routing Algorithms', () => {
    it('computes accurate Haversine distance and optimizes multi-stop TSP route via 2-Opt', () => {
      const dZero = haversineKm({ lat: 32.0853, lng: 34.7818 }, { lat: 32.0853, lng: 34.7818 });
      expect(dZero).toBe(0);

      // Intentionally zigzagging stops: Tel Aviv -> Eilat -> Haifa -> Jerusalem
      const stops = [
        { id: 'tlv', name: 'Tel Aviv', lat: 32.0853, lng: 34.7818 },
        { id: 'eth', name: 'Eilat', lat: 29.5577, lng: 34.9519 },
        { id: 'hfa', name: 'Haifa', lat: 32.794, lng: 34.9896 },
        { id: 'jrs', name: 'Jerusalem', lat: 31.7683, lng: 35.2137 },
      ];
      const res = optimizeTspRoute(stops, true);
      expect(res.orderedStops.length).toBe(4);
      expect(res.orderedStops[0].id).toBe('tlv');
      expect(res.optimizedDistanceKm).toBeLessThanOrEqual(res.baselineDistanceKm);
      expect(res.savedKm).toBeGreaterThan(50);
    });

    it('runs Kahn Topological Sort + Critical Path and catches dependency cycles', () => {
      const dag = analyzeDependenciesTopo([
        { id: 'Design', duration: 3, dependencies: [] },
        { id: 'Backend', duration: 5, dependencies: ['Design'] },
        { id: 'Copy', duration: 2, dependencies: ['Design'] },
        { id: 'QA', duration: 2, dependencies: ['Backend', 'Copy'] },
      ]);
      expect(dag.hasCycle).toBe(false);
      expect(dag.totalDuration).toBe(10); // Design(3) + Backend(5) + QA(2)
      expect(dag.criticalPath).toEqual(['Design', 'Backend', 'QA']);

      const cyclic = analyzeDependenciesTopo([
        { id: 'A', duration: 2, dependencies: ['B'] },
        { id: 'B', duration: 2, dependencies: ['A'] },
      ]);
      expect(cyclic.hasCycle).toBe(true);
      expect(cyclic.cycleNodes).toEqual(['A', 'B']);
    });
  });

  describe('Image Palette K-Means & Audio Pitch Detection', () => {
    it('extracts dominant RGB colors and WCAG contrast ratios via K-Means', () => {
      // 60 pure red pixels + 40 pure blue pixels
      const pixels = new Uint8ClampedArray(100 * 4);
      for (let i = 0; i < 60; i++) {
        pixels[i * 4] = 220;
        pixels[i * 4 + 1] = 20;
        pixels[i * 4 + 2] = 20;
        pixels[i * 4 + 3] = 255;
      }
      for (let i = 60; i < 100; i++) {
        pixels[i * 4] = 20;
        pixels[i * 4 + 1] = 40;
        pixels[i * 4 + 2] = 230;
        pixels[i * 4 + 3] = 255;
      }

      const palette = extractDominantPaletteKMeans(pixels, 2);
      expect(palette.length).toBe(2);
      expect(palette[0].percentage).toBeGreaterThanOrEqual(59);
      expect(palette[0].hex).toBe('#DC1414');
      expect(palette[0].contrastWhite).toBeGreaterThan(4);
    });

    it('detects 440Hz A4 sine wave accurately via autocorrelation', () => {
      const note = freqToNoteInfo(440);
      expect(note?.noteName).toBe('A');
      expect(note?.octave).toBe(4);
      expect(note?.centsOff).toBe(0);
      expect(note?.inTune).toBe(true);

      const sampleRate = 48000;
      const buf = new Float32Array(2048);
      for (let i = 0; i < buf.length; i++) {
        buf[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate);
      }
      const detected = detectPitchAutocorrelation(buf, sampleRate);
      expect(detected).not.toBeNull();
      expect(Math.abs((detected || 0) - 440)).toBeLessThan(3);
    });
  });

  describe('CSP Shift Roster & Multilingual Printable Puzzles', () => {
    it('solves constrained shift roster respecting blocked shifts and no-same-day rule', () => {
      const res = solveShiftRoster(
        [
          { id: 'e1', name: 'Noa', maxShifts: 2, blockedShiftIds: ['s1'] },
          { id: 'e2', name: 'Eli', maxShifts: 2, blockedShiftIds: [] },
          { id: 'e3', name: 'Maya', maxShifts: 2, blockedShiftIds: [] },
        ],
        [
          { id: 's1', label: 'Sun AM', dayIndex: 0, requiredCount: 1 },
          { id: 's2', label: 'Sun PM', dayIndex: 0, requiredCount: 1 },
          { id: 's3', label: 'Mon AM', dayIndex: 1, requiredCount: 1 },
        ]
      );
      expect(res.solved).toBe(true);
      expect(res.assignments['s1']).not.toContain('Noa');
      expect(res.fairnessSpread).toBeLessThanOrEqual(1);
    });

    it('generates and solves a valid 9x9 Sudoku board', () => {
      const { puzzle, solution } = generateSudoku('medium', 12345);
      const solved = solveSudoku(puzzle);
      expect(solved).not.toBeNull();
      // Validate all rows 1..9 sum to 45
      for (let r = 0; r < 9; r++) {
        const sum = solved![r].reduce((a, b) => a + b, 0);
        expect(sum).toBe(45);
        expect(solution[r].reduce((a, b) => a + b, 0)).toBe(45);
      }
    });

    it('generates multilingual Word Search grid with Hebrew and English words', () => {
      const ws = generateWordSearch(['ALGORITHMS', 'SOLVER', 'GRAPH'], 12, 99);
      expect(ws.grid.length).toBe(12);
      expect(ws.placedWords.length).toBe(3);

      const heWs = generateWordSearch(['אלגוריתם', 'גרף', 'מטריצה'], 10, 77);
      expect(heWs.placedWords.length).toBe(3);
      // Verify filler chars used Hebrew alphabet
      const flat = heWs.grid.flat().join('');
      expect(/[\u0590-\u05FF]/.test(flat)).toBe(true);
    });
  });
});

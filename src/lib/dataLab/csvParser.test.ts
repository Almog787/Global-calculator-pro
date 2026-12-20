import { describe, it, expect } from 'vitest';
import {
  detectDelimiter,
  parseCsvToTable,
  jsonArrayToTable,
  sanitizeIdentifier,
  quoteIdent,
} from './csvParser';
import { buildDatasetteLiteUrl } from './sampleDatasets';

describe('CSV Parser & Datasette Lite Bridge Helpers', () => {
  it('auto-detects comma, semicolon, and tab delimiters', () => {
    expect(detectDelimiter('a,b,c\n1,2,3')).toBe(',');
    expect(detectDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(detectDelimiter('a\tb\tc\n1\t2\t3')).toBe('\t');
  });

  it('parses UTF-8 BOM, quoted commas, Hebrew headers, and infers SQLite types', () => {
    const csv = '\uFEFF"עיר",pop,ratio\n"תל אביב, יפו",470000,1.25\n"חיפה",290000,0.8';
    const table = parseCsvToTable(csv);
    expect(table.columns).toEqual(['עיר', 'pop', 'ratio']);
    expect(table.types).toEqual(['TEXT', 'INTEGER', 'REAL']);
    expect(table.rows).toEqual([
      ['תל אביב, יפו', 470000, 1.25],
      ['חיפה', 290000, 0.8],
    ]);
  });

  it('converts JSON arrays to SQLite table schemas safely', () => {
    const table = jsonArrayToTable([
      { '1st col': 'A', score: 10, active: true },
      { '1st col': 'B', score: 20.5, active: false },
    ]);
    expect(table.columns).toEqual(['c_1st_col', 'score', 'active']);
    expect(table.types[1]).toBe('REAL');
    expect(sanitizeIdentifier('  $$$  ', 'col_1')).toBe('col_1');
    expect(quoteIdent('a"b')).toBe('"a""b"');
  });

  it('builds safe Datasette Lite URLs with analytics=off', () => {
    const url = buildDatasetteLiteUrl('https://raw.githubusercontent.com/simonw/demo/main/data.csv', 'csv');
    expect(url).toContain('https://lite.datasette.io/?csv=');
    expect(url).toContain('analytics=off');
    expect(buildDatasetteLiteUrl('javascript:alert(1)', 'csv')).toBeNull();
  });
});

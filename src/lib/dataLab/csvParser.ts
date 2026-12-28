/**
 * RFC-4180 CSV parser (powered by Papa Parse) & SQLite identifier/type helpers
 * for client-side SQLite Explorer. Supports UTF-8 BOM, auto delimiter detection
 * (, ; \t |), quoted commas, multiline fields, and malformed input warnings.
 */
import Papa from 'papaparse';

export type SqliteColumnType = 'INTEGER' | 'REAL' | 'TEXT';

export interface ParsedTable {
  columns: string[];
  types: SqliteColumnType[];
  rows: (string | number | null)[][];
  delimiter: string;
  warnings?: string[];
}

export function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let maxCount = -1;
  for (const delim of candidates) {
    let count = 0;
    let inQuotes = false;
    for (let i = 0; i < firstLine.length; i++) {
      const ch = firstLine[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && ch === delim) count++;
    }
    if (count > maxCount) {
      maxCount = count;
      best = delim;
    }
  }
  return best;
}

export function sanitizeIdentifier(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/^\uFEFF/, '')
    .trim()
    .replace(/[^a-zA-Z0-9_\u0590-\u05FF\u0600-\u06FF\u0400-\u04FF]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `c_${cleaned}` : cleaned;
}

export function quoteIdent(ident: string): string {
  return `"${ident.replace(/"/g, '""')}"`;
}

export function inferColumnType(values: string[]): SqliteColumnType {
  let seen = 0;
  let allInt = true;
  let allReal = true;
  for (const raw of values) {
    const v = raw.trim();
    if (v === '' || v.toLowerCase() === 'null') continue;
    seen++;
    if (/^-?\d+$/.test(v) && Math.abs(Number(v)) <= Number.MAX_SAFE_INTEGER) {
      continue;
    }
    allInt = false;
    if (/^-?\d+(\.\d+)?$/.test(v)) {
      continue;
    }
    allReal = false;
    break;
  }
  if (seen === 0) return 'TEXT';
  if (allInt) return 'INTEGER';
  if (allReal) return 'REAL';
  return 'TEXT';
}

export function parseCsvToTable(rawInput: string, forcedDelimiter?: string): ParsedTable {
  const text = rawInput.replace(/^\uFEFF/, '');
  const result = Papa.parse<string[]>(text, {
    delimiter: forcedDelimiter || '',
    delimitersToGuess: [',', ';', '\t', '|'],
    header: false,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });

  const delimiter = forcedDelimiter || result.meta?.delimiter || detectDelimiter(text);
  const warnings = (result.errors || [])
    .slice(0, 5)
    .map((e) => (typeof e.row === 'number' ? `Row ${e.row + 1}: ${e.message}` : e.message));

  const nonEmpty = (result.data || []).filter((r) => Array.isArray(r) && r.some((v) => String(v ?? '').trim().length > 0));
  if (nonEmpty.length === 0) {
    return { columns: [], types: [], rows: [], delimiter, warnings: warnings.length > 0 ? warnings : undefined };
  }

  // Deduplicate sanitized column names
  const seenNames = new Map<string, number>();
  const columns = nonEmpty[0].map((rawName, idx) => {
    const base = sanitizeIdentifier(String(rawName ?? ''), `col_${idx + 1}`);
    const count = seenNames.get(base.toLowerCase()) || 0;
    seenNames.set(base.toLowerCase(), count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const dataRows = nonEmpty.slice(1);
  const sampleRows = dataRows.slice(0, 200);
  const types = columns.map((_, colIdx) =>
    inferColumnType(sampleRows.map((r) => String(r[colIdx] ?? '')))
  );

  const rows: (string | number | null)[][] = dataRows.map((r) =>
    columns.map((_, colIdx) => {
      const cell = r[colIdx] === undefined || r[colIdx] === null ? '' : String(r[colIdx]);
      const raw = cell.trim();
      if (raw === '' || raw.toLowerCase() === 'null') return null;
      if (types[colIdx] === 'INTEGER' || types[colIdx] === 'REAL') {
        const n = Number(raw);
        return Number.isFinite(n) ? n : raw;
      }
      return cell;
    })
  );

  return {
    columns,
    types,
    rows,
    delimiter,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

export function jsonArrayToTable(items: Record<string, unknown>[]): ParsedTable {
  if (!Array.isArray(items) || items.length === 0) {
    return { columns: [], types: [], rows: [], delimiter: ',' };
  }
  const rawKeys = Array.from(
    new Set(items.flatMap((row) => (row && typeof row === 'object' ? Object.keys(row) : [])))
  );
  const seen = new Map<string, number>();
  const columns = rawKeys.map((k, idx) => {
    const base = sanitizeIdentifier(k, `col_${idx + 1}`);
    const c = seen.get(base.toLowerCase()) || 0;
    seen.set(base.toLowerCase(), c + 1);
    return c === 0 ? base : `${base}_${c + 1}`;
  });

  const sample = items.slice(0, 200);
  const types = rawKeys.map((k) =>
    inferColumnType(
      sample.map((r) => {
        const v = r?.[k];
        return v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
      })
    )
  );

  const rows: (string | number | null)[][] = items.map((r) =>
    rawKeys.map((k, idx) => {
      const v = r?.[k];
      if (v === null || v === undefined || v === '') return null;
      if (typeof v === 'object') return JSON.stringify(v);
      if (types[idx] === 'INTEGER' || types[idx] === 'REAL') {
        const n = Number(v);
        return Number.isFinite(n) ? n : String(v);
      }
      return typeof v === 'boolean' ? (v ? 1 : 0) : String(v);
    })
  );

  return { columns, types, rows, delimiter: ',' };
}

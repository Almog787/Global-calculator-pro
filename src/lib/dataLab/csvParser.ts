/**
 * RFC-4180 CSV parser & SQLite identifier/type helpers for client-side SQLite Explorer.
 * Supports UTF-8 BOM, auto delimiter detection (, ; \t), quoted fields, and type inference.
 */

export type SqliteColumnType = 'INTEGER' | 'REAL' | 'TEXT';

export interface ParsedTable {
  columns: string[];
  types: SqliteColumnType[];
  rows: (string | number | null)[][];
  delimiter: string;
}

export function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const candidates = [',', ';', '\t'];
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
  const delimiter = forcedDelimiter || detectDelimiter(text);

  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      matrix.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      matrix.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    matrix.push(row);
  }

  const nonEmpty = matrix.filter((r) => r.some((v) => v.trim().length > 0));
  if (nonEmpty.length === 0) {
    return { columns: [], types: [], rows: [], delimiter };
  }

  // Deduplicate sanitized column names
  const seenNames = new Map<string, number>();
  const columns = nonEmpty[0].map((rawName, idx) => {
    const base = sanitizeIdentifier(rawName, `col_${idx + 1}`);
    const count = seenNames.get(base.toLowerCase()) || 0;
    seenNames.set(base.toLowerCase(), count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const dataRows = nonEmpty.slice(1);
  const sampleRows = dataRows.slice(0, 200);
  const types = columns.map((_, colIdx) =>
    inferColumnType(sampleRows.map((r) => r[colIdx] ?? ''))
  );

  const rows: (string | number | null)[][] = dataRows.map((r) =>
    columns.map((_, colIdx) => {
      const raw = (r[colIdx] ?? '').trim();
      if (raw === '' || raw.toLowerCase() === 'null') return null;
      if (types[colIdx] === 'INTEGER' || types[colIdx] === 'REAL') {
        const n = Number(raw);
        return Number.isFinite(n) ? n : raw;
      }
      return r[colIdx] ?? '';
    })
  );

  return { columns, types, rows, delimiter };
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

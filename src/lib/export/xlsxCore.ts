import JSZip from 'jszip';

export type ExcelCellValue = string | number | boolean | null | undefined;

export interface ExcelSheetInput {
  name: string;
  rows: ExcelCellValue[][];
  colWidths?: number[];
}

const UNSAFE_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_XLSX_DECOMPRESSED_BYTES = 50 * 1024 * 1024; // 50 MB zip-bomb safety cap

/**
 * Sanitizes any cell value to prevent CSV / Formula Injection (CWE-1236).
 * If a string begins with dangerous formula trigger characters (=, +, -, @, |, \t, \r),
 * it is safely prepended with a single quote (') so spreadsheet engines treat it as plain text.
 */
export function sanitizeExcelCell<T>(value: T): T {
  if (typeof value !== 'string') return value;
  const trimmed = value.trimStart();
  if (
    trimmed.startsWith('=') ||
    trimmed.startsWith('+') ||
    trimmed.startsWith('-') ||
    trimmed.startsWith('@') ||
    trimmed.startsWith('|') ||
    trimmed.startsWith('\t') ||
    trimmed.startsWith('\r')
  ) {
    return `'${value}` as unknown as T;
  }
  return value;
}

export function sanitizeExcelRows(rows: ExcelCellValue[][]): ExcelCellValue[][] {
  return rows.map((row) => row.map((cell) => sanitizeExcelCell(cell)));
}

function escapeXml(raw: string): string {
  // Strip XML 1.0 illegal control characters while keeping \t, \n, \r
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code === 0x09 || code === 0x0a || code === 0x0d || (code >= 0x20 && code <= 0xd7ff) || (code >= 0xe000 && code <= 0xfffd)) {
      const ch = raw[i];
      if (ch === '&') out += '&amp;';
      else if (ch === '<') out += '&lt;';
      else if (ch === '>') out += '&gt;';
      else if (ch === '"') out += '&quot;';
      else if (ch === "'") out += '&apos;';
      else out += ch;
    }
  }
  return out;
}

function unescapeXml(raw: string): string {
  return raw
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function colIndexToLetter(index: number): string {
  let col = index + 1;
  let letters = '';
  while (col > 0) {
    const rem = (col - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    col = Math.floor((col - 1) / 26);
  }
  return letters;
}

function colRefToIndex(ref: string): number {
  const letters = ref.replace(/\d+/g, '').toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

/**
 * Sanitizes worksheet names to comply with Excel's 31-character limit and forbidden characters.
 */
function sanitizeSheetName(name: string, index: number, used: Set<string>): string {
  const cleaned = name.replace(/[\\/?*[\]:]/g, ' ').trim();
  const base = (cleaned || `Sheet${index + 1}`).slice(0, 31);
  if (!used.has(base.toLowerCase())) {
    used.add(base.toLowerCase());
    return base;
  }
  let suffix = 2;
  while (suffix < 100) {
    const tag = ` (${suffix})`;
    const candidate = `${base.slice(0, 31 - tag.length)}${tag}`;
    if (!used.has(candidate.toLowerCase())) {
      used.add(candidate.toLowerCase());
      return candidate;
    }
    suffix++;
  }
  return `Sheet${index + 1}`;
}

function buildWorksheetXml(sheet: ExcelSheetInput): string {
  const safeRows = sanitizeExcelRows(sheet.rows);
  const colsXml =
    sheet.colWidths && sheet.colWidths.length > 0
      ? `<cols>${sheet.colWidths
          .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(6, Math.min(100, w))}" customWidth="1"/>`)
          .join('')}</cols>`
      : '';

  const rowsXml = safeRows
    .map((row, rIdx) => {
      const rowNum = rIdx + 1;
      const cellsXml = row
        .map((cell, cIdx) => {
          if (cell === null || cell === undefined || cell === '') return '';
          const ref = `${colIndexToLetter(cIdx)}${rowNum}`;
          if (typeof cell === 'number' && Number.isFinite(cell)) {
            return `<c r="${ref}"><v>${cell}</v></c>`;
          }
          if (typeof cell === 'boolean') {
            return `<c r="${ref}" t="b"><v>${cell ? 1 : 0}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(cell))}</t></is></c>`;
        })
        .join('');
      return `<row r="${rowNum}">${cellsXml}</row>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `${colsXml}<sheetData>${rowsXml}</sheetData></worksheet>`;
}

/**
 * Generates a valid multi-sheet .xlsx binary (Uint8Array) purely via JSZip with zero vulnerable dependencies.
 */
export async function buildXlsxBytes(sheets: ExcelSheetInput[]): Promise<Uint8Array> {
  const zip = new JSZip();
  const safeSheets = sheets.length > 0 ? sheets : [{ name: 'Sheet1', rows: [] }];
  const usedNames = new Set<string>();
  const sheetNames = safeSheets.map((s, i) => sanitizeSheetName(s.name, i, usedNames));

  const contentTypeOverrides = sheetNames
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
      contentTypeOverrides +
      `</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`
  );

  const sheetEntries = sheetNames
    .map(
      (name, i) =>
        `<sheet name="${escapeXml(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    )
    .join('');

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
      `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets>${sheetEntries}</sheets></workbook>`
  );

  const sheetRels = sheetNames
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join('');

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      sheetRels +
      `<Relationship Id="rId${sheetNames.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
      `</Relationships>`
  );

  zip.file(
    'xl/styles.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>` +
      `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>` +
      `</styleSheet>`
  );

  safeSheets.forEach((sheet, i) => {
    zip.file(`xl/worksheets/sheet${i + 1}.xml`, buildWorksheetXml(sheet));
  });

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

/**
 * Builds an .xlsx workbook in browser memory and triggers a file download.
 */
export async function downloadExcelWorkbook(
  sheets: ExcelSheetInput[],
  filename: string
): Promise<void> {
  const bytes = await buildXlsxBytes(sheets);
  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const finalName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseSharedStrings(xml: string): string[] {
  const strings: string[] = [];
  const siMatches = xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g);
  for (const m of siMatches) {
    const parts = Array.from(m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)).map((t) =>
      unescapeXml(t[1])
    );
    strings.push(parts.join(''));
  }
  return strings;
}

function parseSheetRows(xml: string, sharedStrings: string[]): (string | number | boolean | null)[][] {
  const rows: (string | number | boolean | null)[][] = [];
  const rowMatches = xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g);

  for (const rm of rowMatches) {
    const rowCells: (string | number | boolean | null)[] = [];
    const cellMatches = rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g);

    let nextIdx = 0;
    for (const cm of cellMatches) {
      const attrs = cm[1];
      const body = cm[2] || '';
      const refMatch = /\br="([A-Za-z]+\d+)"/.exec(attrs);
      const colIdx = refMatch ? colRefToIndex(refMatch[1]) : nextIdx;
      nextIdx = colIdx + 1;

      const typeMatch = /\bt="([^"]+)"/.exec(attrs);
      const cellType = typeMatch ? typeMatch[1] : '';

      let value: string | number | boolean | null = null;
      if (cellType === 'inlineStr') {
        const parts = Array.from(body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)).map((t) =>
          unescapeXml(t[1])
        );
        value = parts.join('');
      } else {
        const vMatch = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(body);
        if (vMatch) {
          const rawVal = unescapeXml(vMatch[1]);
          if (cellType === 's') {
            value = sharedStrings[Number(rawVal)] ?? '';
          } else if (cellType === 'b') {
            value = rawVal === '1' || rawVal.toLowerCase() === 'true';
          } else if (cellType === 'str' || cellType === 'e') {
            value = rawVal;
          } else {
            const n = Number(rawVal);
            value = Number.isFinite(n) && rawVal.trim() !== '' ? n : rawVal;
          }
        }
      }

      while (rowCells.length < colIdx) rowCells.push(null);
      rowCells[colIdx] = value;
    }

    if (rowCells.length > 0) rows.push(rowCells);
  }

  return rows;
}

/**
 * Safely reads the first worksheet of an uploaded .xlsx file using JSZip.
 * Includes zip-bomb size guarding and prototype-pollution key protection.
 */
export async function readFirstXlsxSheet(buffer: ArrayBuffer): Promise<Record<string, unknown>[]> {
  const zip = await JSZip.loadAsync(buffer);

  // Guard against zip-bomb payloads
  let totalEstimatedBytes = 0;
  for (const file of Object.values(zip.files)) {
    const internal = file as unknown as { _data?: { uncompressedSize?: number } };
    const size = internal._data?.uncompressedSize ?? 0;
    if (Number.isFinite(size) && size > 0) {
      totalEstimatedBytes += size;
      if (totalEstimatedBytes > MAX_XLSX_DECOMPRESSED_BYTES) {
        throw new Error('Spreadsheet exceeds the safe 50 MB expanded size limit.');
      }
    }
  }

  const sharedStringsFile = zip.file('xl/sharedStrings.xml');
  const sharedStrings = sharedStringsFile
    ? parseSharedStrings(await sharedStringsFile.async('string'))
    : [];

  const sheetFiles = Object.keys(zip.files)
    .filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const firstSheetPath = sheetFiles[0];
  if (!firstSheetPath) {
    throw new Error('No worksheet XML found inside the .xlsx archive.');
  }

  const sheetXml = await zip.file(firstSheetPath)!.async('string');
  const rawRows = parseSheetRows(sheetXml, sharedStrings);
  if (rawRows.length === 0) return [];

  const maxCols = rawRows.reduce((max, r) => Math.max(max, r.length), 0);
  const headerRow = rawRows[0];
  const headers: string[] = [];
  for (let c = 0; c < maxCols; c++) {
    const cell = headerRow[c];
    const label = cell !== null && cell !== undefined && String(cell).trim() ? String(cell).trim() : `col_${c + 1}`;
    headers.push(UNSAFE_OBJECT_KEYS.has(label) ? `col_${c + 1}` : label);
  }

  const result: Record<string, unknown>[] = [];
  for (let r = 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    let hasValue = false;
    const obj: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (let c = 0; c < headers.length; c++) {
      const val = c < row.length ? row[c] : null;
      if (val !== null && val !== '') hasValue = true;
      obj[headers[c]] = val;
    }
    if (hasValue) result.push(obj);
  }

  return result;
}

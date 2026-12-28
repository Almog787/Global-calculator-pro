/**
 * Pure helper utilities for PdfToolkit (page range parsing, safe filename, ASCII check).
 * Kept free of heavy pdf-lib imports so tests and initial bundles remain fast.
 */

export function parsePageRange(input: string, maxPages: number): number[] {
  if (!Number.isFinite(maxPages) || maxPages <= 0) return [];
  const trimmed = input.trim();
  if (!trimmed) {
    return Array.from({ length: maxPages }, (_, i) => i);
  }
  const indices: number[] = [];
  const seen = new Set<number>();
  const parts = trimmed.split(/[,;\s]+/).filter(Boolean);

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      let start = Number(rangeMatch[1]);
      let end = Number(rangeMatch[2]);
      if (start > end) {
        [start, end] = [end, start];
      }
      for (let p = start; p <= end; p++) {
        if (p >= 1 && p <= maxPages) {
          const idx = p - 1;
          if (!seen.has(idx)) {
            seen.add(idx);
            indices.push(idx);
          }
        }
      }
      continue;
    }
    const singleMatch = part.match(/^(\d+)$/);
    if (singleMatch) {
      const p = Number(singleMatch[1]);
      if (p >= 1 && p <= maxPages) {
        const idx = p - 1;
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
    }
  }

  return indices;
}

export function isWinAnsiSafe(text: string): boolean {
  // Standard PDF Helvetica (WinAnsi) safely encodes printable ASCII (0x20–0x7E)
  return /^[\x20-\x7E]*$/.test(text);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function safePdfBaseName(filename: string, fallback = 'document'): string {
  const cleaned = filename
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9_\-\u0590-\u05FF\u0600-\u06FF\u0400-\u04FF]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

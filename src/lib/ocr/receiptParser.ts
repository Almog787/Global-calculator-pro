export interface ExtractedReceiptData {
  amounts: number[];
  maxAmount: number | null;
  sumAmounts: number;
  dates: string[];
  emails: string[];
  lineCount: number;
  wordCount: number;
}

/**
 * Extracts monetary figures, dates, and emails from raw OCR text deterministically.
 */
export function extractReceiptData(rawText: string): ExtractedReceiptData {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      amounts: [],
      maxAmount: null,
      sumAmounts: 0,
      dates: [],
      emails: [],
      lineCount: 0,
      wordCount: 0,
    };
  }

  // Match currency amounts like $1,234.56, €99.50, ₪450.00, 120.00, 1,050.90
  const amountMatches =
    trimmed.match(/(?:[$€£₪¥]\s*)?\d{1,3}(?:,\d{3})*(?:\.\d{2})|(?:[$€£₪¥]\s*)\d+(?:\.\d{1,2})?/g) ||
    [];
  const amounts = amountMatches
    .map((m) => Number(m.replace(/[^0-9.]/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0 && n < 10_000_000);

  const uniqueAmounts = Array.from(new Set(amounts.map((n) => Number(n.toFixed(2)))));
  const maxAmount = uniqueAmounts.length > 0 ? Math.max(...uniqueAmounts) : null;
  const sumAmounts = Number(amounts.reduce((acc, v) => acc + v, 0).toFixed(2));

  const dateMatches =
    trimmed.match(/\b(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})\b/g) || [];
  const dates = Array.from(new Set(dateMatches)).slice(0, 15);

  const emailMatches = trimmed.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  const emails = Array.from(new Set(emailMatches)).slice(0, 10);

  return {
    amounts: uniqueAmounts.slice(0, 30),
    maxAmount,
    sumAmounts,
    dates,
    emails,
    lineCount: trimmed.split(/\r?\n/).filter((l) => l.trim()).length,
    wordCount: trimmed.split(/\s+/).filter(Boolean).length,
  };
}

/**
 * Modular client-side Data Recipe Engine inspired by GCHQ CyberChef (Apache-2.0 License).
 * Zero server uploads, zero external APIs, lightweight pure TypeScript + Web Crypto API.
 */

export type RecipeCategory =
  | 'encoding'
  | 'formats'
  | 'text'
  | 'crypto'
  | 'inspect';

export interface OpArgSchema {
  key: string;
  label: string;
  type: 'text' | 'select' | 'checkbox';
  defaultValue: string | boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
}

export interface RecipeOperation {
  id: string;
  name: string;
  category: RecipeCategory;
  description: string;
  reverseOpId?: string;
  args?: OpArgSchema[];
  run: (input: string, args: Record<string, string | boolean>) => Promise<string> | string;
}

export interface RecipeStep {
  uid: string;
  opId: string;
  enabled: boolean;
  args: Record<string, string | boolean>;
}

export interface StepTrace {
  uid: string;
  opId: string;
  name: string;
  ok: boolean;
  error?: string;
  durationMs: number;
}

export interface PipelineResult {
  output: string;
  trace: StepTrace[];
  failedStepUid?: string;
}

export interface JwtDecodeResult {
  validFormat: boolean;
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  signature: string;
  rawHeader: string;
  rawPayload: string;
  alg: string;
  issuedAt: number | null;
  notBefore: number | null;
  expiresAt: number | null;
  isExpired: boolean | null;
  error?: string;
}

export interface SmartSuggestion {
  id: string;
  label: string;
  description: string;
  steps: Array<{ opId: string; args?: Record<string, string | boolean> }>;
}

// ── UTF-8 Base64 / Base64URL helpers ────────────────────────────────────────
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: false });

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const cleaned = b64.replace(/\s+/g, '');
  if (!cleaned) return new Uint8Array(0);
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function utf8ToBase64(str: string): string {
  return bytesToBase64(encoder.encode(str));
}

export function base64ToUtf8(b64: string): string {
  return decoder.decode(base64ToBytes(b64));
}

export function utf8ToBase64Url(str: string): string {
  return utf8ToBase64(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlToUtf8(b64url: string): string {
  let s = b64url.trim().replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4;
  if (pad === 2) s += '==';
  else if (pad === 3) s += '=';
  else if (pad === 1) throw new Error('Invalid Base64URL length');
  return base64ToUtf8(s);
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/(0x|\s+|:|-)/gi, '');
  if (!clean) return new Uint8Array(0);
  if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) {
    throw new Error('Invalid hexadecimal string');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    out[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  }
  return out;
}

// ── Pure TypeScript CRC32 & MD5 (no external crypto dependency) ─────────────
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32Hex(input: string): string {
  const bytes = encoder.encode(input);
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

// Compact RFC 1321 MD5 implementation for legacy checksum verification (non-cryptographic use)
export function md5Hex(input: string): string {
  const bytes = encoder.encode(input);
  const len = bytes.length;
  const wordCount = (((len + 8) >>> 6) + 1) * 16;
  const words = new Uint32Array(wordCount);

  for (let i = 0; i < len; i++) {
    words[i >>> 2] |= bytes[i] << ((i % 4) * 8);
  }
  words[len >>> 2] |= 0x80 << ((len % 4) * 8);
  words[wordCount - 2] = (len * 8) >>> 0;
  words[wordCount - 1] = Math.floor((len * 8) / 0x100000000);

  let a = 0x67452301;
  let b = 0xefcdab89;
  let c = 0x98badcfe;
  let d = 0x10325476;

  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const k = new Uint32Array(64);
  for (let i = 0; i < 64; i++) {
    k[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  for (let offset = 0; offset < wordCount; offset += 16) {
    let aa = a;
    let bb = b;
    let cc = c;
    let dd = d;

    for (let i = 0; i < 64; i++) {
      let f: number;
      let g: number;
      if (i < 16) {
        f = (bb & cc) | (~bb & dd);
        g = i;
      } else if (i < 32) {
        f = (dd & bb) | (~dd & cc);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = bb ^ cc ^ dd;
        g = (3 * i + 5) % 16;
      } else {
        f = cc ^ (bb | ~dd);
        g = (7 * i) % 16;
      }
      const temp = dd;
      dd = cc;
      cc = bb;
      const sum = (aa + f + k[i] + words[offset + g]) >>> 0;
      const rot = ((sum << s[i]) | (sum >>> (32 - s[i]))) >>> 0;
      bb = (bb + rot) >>> 0;
      aa = temp;
    }

    a = (a + aa) >>> 0;
    b = (b + bb) >>> 0;
    c = (c + cc) >>> 0;
    d = (d + dd) >>> 0;
  }

  const out = new Uint8Array(16);
  const view = new DataView(out.buffer);
  view.setUint32(0, a, true);
  view.setUint32(4, b, true);
  view.setUint32(8, c, true);
  view.setUint32(12, d, true);
  return bytesToHex(out);
}

async function webCryptoDigest(alg: 'SHA-1' | 'SHA-256' | 'SHA-512', input: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest(alg, encoder.encode(input));
  return bytesToHex(new Uint8Array(digest));
}

async function hmacSha256Hex(input: string, secret: string): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(input));
  return bytesToHex(new Uint8Array(sig));
}

// ── JWT Inspector ───────────────────────────────────────────────────────────
export function decodeJwtDetailed(token: string): JwtDecodeResult {
  const cleaned = token.trim().replace(/^Bearer\s+/i, '');
  const parts = cleaned.split('.');
  if (parts.length !== 3) {
    return {
      validFormat: false,
      header: null,
      payload: null,
      signature: '',
      rawHeader: '',
      rawPayload: '',
      alg: '',
      issuedAt: null,
      notBefore: null,
      expiresAt: null,
      isExpired: null,
      error: 'Expected 3 dot-separated Base64URL segments (header.payload.signature).',
    };
  }
  try {
    const rawHeader = base64UrlToUtf8(parts[0]);
    const rawPayload = base64UrlToUtf8(parts[1]);
    const header = JSON.parse(rawHeader) as Record<string, unknown>;
    const payload = JSON.parse(rawPayload) as Record<string, unknown>;
    const nowSec = Math.floor(Date.now() / 1000);
    const issuedAt = typeof payload.iat === 'number' ? payload.iat : null;
    const notBefore = typeof payload.nbf === 'number' ? payload.nbf : null;
    const expiresAt = typeof payload.exp === 'number' ? payload.exp : null;
    return {
      validFormat: true,
      header,
      payload,
      signature: parts[2],
      rawHeader,
      rawPayload,
      alg: typeof header.alg === 'string' ? header.alg : 'unknown',
      issuedAt,
      notBefore,
      expiresAt,
      isExpired: expiresAt !== null ? expiresAt < nowSec : null,
    };
  } catch (err) {
    return {
      validFormat: false,
      header: null,
      payload: null,
      signature: parts[2] || '',
      rawHeader: '',
      rawPayload: '',
      alg: '',
      issuedAt: null,
      notBefore: null,
      expiresAt: null,
      isExpired: null,
      error: err instanceof Error ? err.message : 'Unable to parse JWT JSON payload.',
    };
  }
}

// ── Simple CSV ↔ JSON conversion helpers ────────────────────────────────────
function simpleCsvToObjects(input: string, delimiter: string): Record<string, string>[] {
  const lines: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      lines.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      lines.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    lines.push(row);
  }
  const nonEmpty = lines.filter((r) => r.some((c) => c.trim().length > 0));
  if (nonEmpty.length === 0) return [];
  const headers = nonEmpty[0].map((h, idx) => h.trim() || `col_${idx + 1}`);
  return nonEmpty.slice(1).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = r[i] ?? '';
    });
    return obj;
  });
}

function escapeCsvCell(val: unknown, delimiter: string): string {
  const str = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
  if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function calculateEntropy(text: string): { bitsPerChar: number; totalBits: number; rating: 'low' | 'moderate' | 'strong' | 'very-strong' } {
  if (!text) return { bitsPerChar: 0, totalBits: 0, rating: 'low' };
  const freq = new Map<string, number>();
  for (const ch of text) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  const len = Array.from(text).length;
  let entropy = 0;
  for (const count of freq.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  const totalBits = entropy * len;
  let rating: 'low' | 'moderate' | 'strong' | 'very-strong' = 'low';
  if (entropy >= 4.5 && totalBits >= 96) rating = 'very-strong';
  else if (entropy >= 3.5 && totalBits >= 64) rating = 'strong';
  else if (entropy >= 2.5) rating = 'moderate';
  return { bitsPerChar: entropy, totalBits, rating };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function unescapeHtml(s: string): string {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

// ── 37 Modular Recipe Operations ────────────────────────────────────────────
export const RECIPE_OPERATIONS: RecipeOperation[] = [
  // Encoding (12)
  {
    id: 'to_base64',
    name: 'To Base64',
    category: 'encoding',
    description: 'Encode UTF-8 text into standard Base64.',
    reverseOpId: 'from_base64',
    run: (input) => utf8ToBase64(input),
  },
  {
    id: 'from_base64',
    name: 'From Base64',
    category: 'encoding',
    description: 'Decode standard Base64 string back to UTF-8 text.',
    reverseOpId: 'to_base64',
    run: (input) => base64ToUtf8(input),
  },
  {
    id: 'to_base64url',
    name: 'To Base64URL',
    category: 'encoding',
    description: 'URL-safe Base64 encoding used in JWTs and links.',
    reverseOpId: 'from_base64url',
    run: (input) => utf8ToBase64Url(input),
  },
  {
    id: 'from_base64url',
    name: 'From Base64URL',
    category: 'encoding',
    description: 'Decode URL-safe Base64URL string to UTF-8 text.',
    reverseOpId: 'to_base64url',
    run: (input) => base64UrlToUtf8(input),
  },
  {
    id: 'url_encode',
    name: 'URL Encode',
    category: 'encoding',
    description: 'Percent-encode reserved URL characters.',
    reverseOpId: 'url_decode',
    run: (input) => encodeURIComponent(input),
  },
  {
    id: 'url_decode',
    name: 'URL Decode',
    category: 'encoding',
    description: 'Decode percent-encoded URL strings.',
    reverseOpId: 'url_encode',
    run: (input) => decodeURIComponent(input.replace(/\+/g, ' ')),
  },
  {
    id: 'to_hex',
    name: 'To Hex',
    category: 'encoding',
    description: 'Convert UTF-8 text to hexadecimal bytes.',
    reverseOpId: 'from_hex',
    args: [
      {
        key: 'delimiter',
        label: 'Delimiter',
        type: 'select',
        defaultValue: ' ',
        options: [
          { value: ' ', label: 'Space' },
          { value: '', label: 'None' },
          { value: ':', label: 'Colon (:)' },
          { value: '-', label: 'Dash (-)' },
        ],
      },
    ],
    run: (input, args) => {
      const hex = bytesToHex(encoder.encode(input));
      const delim = String(args.delimiter ?? ' ');
      if (!delim) return hex;
      return hex.match(/.{1,2}/g)?.join(delim) || '';
    },
  },
  {
    id: 'from_hex',
    name: 'From Hex',
    category: 'encoding',
    description: 'Decode hex bytes (with spaces, colons or 0x prefix) to UTF-8 text.',
    reverseOpId: 'to_hex',
    run: (input) => decoder.decode(hexToBytes(input)),
  },
  {
    id: 'to_binary',
    name: 'To Binary',
    category: 'encoding',
    description: 'Convert UTF-8 text to 8-bit binary byte strings.',
    reverseOpId: 'from_binary',
    run: (input) => Array.from(encoder.encode(input), (b) => b.toString(2).padStart(8, '0')).join(' '),
  },
  {
    id: 'from_binary',
    name: 'From Binary',
    category: 'encoding',
    description: 'Convert 8-bit binary bytes back to UTF-8 text.',
    reverseOpId: 'to_binary',
    run: (input) => {
      const cleaned = input.replace(/[^01]/g, '');
      if (!cleaned) return '';
      if (cleaned.length % 8 !== 0) throw new Error('Binary length must be a multiple of 8 bits.');
      const bytes = new Uint8Array(cleaned.length / 8);
      for (let i = 0; i < cleaned.length; i += 8) {
        bytes[i / 8] = parseInt(cleaned.slice(i, i + 8), 2);
      }
      return decoder.decode(bytes);
    },
  },
  {
    id: 'html_encode',
    name: 'To HTML Entities',
    category: 'encoding',
    description: 'Escape &, <, >, quotes into safe HTML entities.',
    reverseOpId: 'html_decode',
    run: (input) => escapeHtml(input),
  },
  {
    id: 'html_decode',
    name: 'From HTML Entities',
    category: 'encoding',
    description: 'Decode named and numeric HTML entities to text.',
    reverseOpId: 'html_encode',
    run: (input) => unescapeHtml(input),
  },
  {
    id: 'unicode_escape',
    name: 'Unicode Escape',
    category: 'encoding',
    description: 'Escape non-ASCII characters as \\uXXXX sequences.',
    reverseOpId: 'unicode_unescape',
    run: (input) =>
      Array.from(input, (ch) => {
        const code = ch.charCodeAt(0);
        return code > 127 ? `\\u${code.toString(16).padStart(4, '0')}` : ch;
      }).join(''),
  },
  {
    id: 'unicode_unescape',
    name: 'Unicode Unescape',
    category: 'encoding',
    description: 'Convert \\uXXXX escapes back to readable characters.',
    reverseOpId: 'unicode_escape',
    run: (input) =>
      input.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16))),
  },
  {
    id: 'rot13',
    name: 'ROT13 Cipher',
    category: 'encoding',
    description: 'Rotate English ASCII letters by 13 positions (self-inverse).',
    reverseOpId: 'rot13',
    run: (input) =>
      input.replace(/[a-zA-Z]/g, (c) => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
      }),
  },

  // Formats & Dev (7)
  {
    id: 'json_prettify',
    name: 'JSON Prettify',
    category: 'formats',
    description: 'Format JSON with clean indentation.',
    reverseOpId: 'json_minify',
    args: [
      {
        key: 'indent',
        label: 'Spaces',
        type: 'select',
        defaultValue: '2',
        options: [
          { value: '2', label: '2 spaces' },
          { value: '4', label: '4 spaces' },
        ],
      },
    ],
    run: (input, args) => JSON.stringify(JSON.parse(input), null, Number(args.indent) || 2),
  },
  {
    id: 'json_minify',
    name: 'JSON Minify',
    category: 'formats',
    description: 'Compact JSON to a single line.',
    reverseOpId: 'json_prettify',
    run: (input) => JSON.stringify(JSON.parse(input)),
  },
  {
    id: 'csv_to_json',
    name: 'CSV to JSON',
    category: 'formats',
    description: 'Convert CSV rows into a formatted JSON array.',
    reverseOpId: 'json_to_csv',
    args: [
      {
        key: 'delimiter',
        label: 'Delimiter',
        type: 'select',
        defaultValue: ',',
        options: [
          { value: ',', label: 'Comma (,)' },
          { value: ';', label: 'Semicolon (;)' },
          { value: '\t', label: 'Tab' },
        ],
      },
    ],
    run: (input, args) => JSON.stringify(simpleCsvToObjects(input, String(args.delimiter || ',')), null, 2),
  },
  {
    id: 'json_to_csv',
    name: 'JSON to CSV',
    category: 'formats',
    description: 'Convert a JSON array of objects to CSV.',
    reverseOpId: 'csv_to_json',
    args: [
      {
        key: 'delimiter',
        label: 'Delimiter',
        type: 'select',
        defaultValue: ',',
        options: [
          { value: ',', label: 'Comma (,)' },
          { value: ';', label: 'Semicolon (;)' },
          { value: '\t', label: 'Tab' },
        ],
      },
    ],
    run: (input, args) => {
      const parsed = JSON.parse(input);
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('Expected a non-empty JSON array.');
      const delim = String(args.delimiter || ',');
      const keys = Array.from(new Set(parsed.flatMap((row) => (row && typeof row === 'object' ? Object.keys(row) : []))));
      const header = keys.map((k) => escapeCsvCell(k, delim)).join(delim);
      const body = parsed.map((row) => keys.map((k) => escapeCsvCell(row?.[k], delim)).join(delim));
      return [header, ...body].join('\n');
    },
  },
  {
    id: 'query_to_json',
    name: 'URL Query to JSON',
    category: 'formats',
    description: 'Parse URL query parameters into a JSON object.',
    reverseOpId: 'json_to_query',
    run: (input) => {
      const raw = input.trim();
      const qIndex = raw.indexOf('?');
      const qs = qIndex >= 0 ? raw.slice(qIndex + 1).split('#')[0] : raw.replace(/^\?/, '');
      const params = new URLSearchParams(qs);
      const obj: Record<string, string | string[]> = {};
      params.forEach((v, k) => {
        if (k in obj) {
          const prev = obj[k];
          obj[k] = Array.isArray(prev) ? [...prev, v] : [prev, v];
        } else {
          obj[k] = v;
        }
      });
      return JSON.stringify(obj, null, 2);
    },
  },
  {
    id: 'json_to_query',
    name: 'JSON to URL Query',
    category: 'formats',
    description: 'Serialize a flat JSON object to a query string.',
    reverseOpId: 'query_to_json',
    run: (input) => {
      const obj = JSON.parse(input) as Record<string, unknown>;
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
        throw new Error('Expected a JSON object.');
      }
      const params = new URLSearchParams();
      Object.entries(obj).forEach(([k, v]) => {
        if (Array.isArray(v)) v.forEach((item) => params.append(k, String(item)));
        else if (v !== undefined && v !== null) params.append(k, String(v));
      });
      return params.toString();
    },
  },
  {
    id: 'jwt_decode',
    name: 'JWT Decode',
    category: 'formats',
    description: 'Decode JWT header & payload claims (without verifying signature).',
    run: (input) => {
      const res = decodeJwtDetailed(input);
      if (!res.validFormat) throw new Error(res.error || 'Invalid JWT token');
      return JSON.stringify(
        {
          header: res.header,
          payload: res.payload,
          expiresAtIso: res.expiresAt ? new Date(res.expiresAt * 1000).toISOString() : null,
          isExpired: res.isExpired,
        },
        null,
        2
      );
    },
  },

  // Text & Regex (8)
  {
    id: 'regex_extract',
    name: 'Regex Extract',
    category: 'text',
    description: 'Extract all substrings matching a regular expression.',
    args: [
      { key: 'pattern', label: 'Pattern', type: 'text', defaultValue: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', placeholder: 'e.g. \\d+' },
      { key: 'caseInsensitive', label: 'Ignore case', type: 'checkbox', defaultValue: true },
    ],
    run: (input, args) => {
      const pattern = String(args.pattern || '');
      if (!pattern) return '';
      const flags = args.caseInsensitive ? 'gi' : 'g';
      const re = new RegExp(pattern, flags);
      const matches = Array.from(input.matchAll(re), (m) => m[0]);
      return matches.join('\n');
    },
  },
  {
    id: 'find_replace',
    name: 'Find & Replace',
    category: 'text',
    description: 'Replace matching text or regex across input.',
    args: [
      { key: 'find', label: 'Find', type: 'text', defaultValue: '', placeholder: 'Search text' },
      { key: 'replace', label: 'Replace with', type: 'text', defaultValue: '', placeholder: 'Replacement' },
      { key: 'useRegex', label: 'Regex mode', type: 'checkbox', defaultValue: false },
    ],
    run: (input, args) => {
      const find = String(args.find || '');
      if (!find) return input;
      const rep = String(args.replace ?? '');
      if (args.useRegex) {
        return input.replace(new RegExp(find, 'g'), rep);
      }
      return input.split(find).join(rep);
    },
  },
  {
    id: 'sort_lines',
    name: 'Sort Lines',
    category: 'text',
    description: 'Sort lines alphabetically or numerically.',
    args: [
      {
        key: 'order',
        label: 'Order',
        type: 'select',
        defaultValue: 'asc',
        options: [
          { value: 'asc', label: 'A → Z' },
          { value: 'desc', label: 'Z → A' },
          { value: 'num', label: 'Numeric' },
        ],
      },
    ],
    run: (input, args) => {
      const lines = input.split(/\r?\n/);
      const order = String(args.order || 'asc');
      if (order === 'num') return lines.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0)).join('\n');
      return lines.sort((a, b) => (order === 'desc' ? b.localeCompare(a) : a.localeCompare(b))).join('\n');
    },
  },
  {
    id: 'unique_lines',
    name: 'Unique Lines',
    category: 'text',
    description: 'Remove duplicate lines preserving first occurrence.',
    args: [{ key: 'ignoreCase', label: 'Ignore case', type: 'checkbox', defaultValue: false }],
    run: (input, args) => {
      const seen = new Set<string>();
      return input
        .split(/\r?\n/)
        .filter((line) => {
          const key = args.ignoreCase ? line.toLowerCase() : line;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join('\n');
    },
  },
  {
    id: 'filter_lines',
    name: 'Filter Lines',
    category: 'text',
    description: 'Keep or exclude lines matching a keyword.',
    args: [
      { key: 'query', label: 'Contains', type: 'text', defaultValue: '' },
      { key: 'invert', label: 'Exclude matches', type: 'checkbox', defaultValue: false },
    ],
    run: (input, args) => {
      const q = String(args.query || '').toLowerCase();
      if (!q) return input;
      return input
        .split(/\r?\n/)
        .filter((line) => {
          const hit = line.toLowerCase().includes(q);
          return args.invert ? !hit : hit;
        })
        .join('\n');
    },
  },
  {
    id: 'change_case',
    name: 'Change Case',
    category: 'text',
    description: 'Convert text between UPPER, lower, Title, camelCase, snake_case.',
    args: [
      {
        key: 'mode',
        label: 'Case',
        type: 'select',
        defaultValue: 'upper',
        options: [
          { value: 'upper', label: 'UPPERCASE' },
          { value: 'lower', label: 'lowercase' },
          { value: 'title', label: 'Title Case' },
          { value: 'snake', label: 'snake_case' },
          { value: 'kebab', label: 'kebab-case' },
        ],
      },
    ],
    run: (input, args) => {
      const mode = String(args.mode || 'upper');
      if (mode === 'lower') return input.toLowerCase();
      if (mode === 'title') return input.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
      if (mode === 'snake') return input.trim().replace(/[\s-]+/g, '_').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
      if (mode === 'kebab') return input.trim().replace(/[\s_]+/g, '-').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      return input.toUpperCase();
    },
  },
  {
    id: 'reverse_text',
    name: 'Reverse Text',
    category: 'text',
    description: 'Reverse characters or line order.',
    reverseOpId: 'reverse_text',
    args: [
      {
        key: 'scope',
        label: 'Scope',
        type: 'select',
        defaultValue: 'chars',
        options: [
          { value: 'chars', label: 'Characters' },
          { value: 'lines', label: 'Line order' },
        ],
      },
    ],
    run: (input, args) =>
      args.scope === 'lines'
        ? input.split(/\r?\n/).reverse().join('\n')
        : Array.from(input).reverse().join(''),
  },
  {
    id: 'trim_lines',
    name: 'Trim & Clean Lines',
    category: 'text',
    description: 'Trim whitespace from every line and drop blank lines.',
    run: (input) =>
      input
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0)
        .join('\n'),
  },

  // Crypto & Hashing (6)
  {
    id: 'sha256',
    name: 'SHA-256 Hash',
    category: 'crypto',
    description: 'Compute cryptographic SHA-256 digest via Web Crypto API.',
    run: (input) => webCryptoDigest('SHA-256', input),
  },
  {
    id: 'sha512',
    name: 'SHA-512 Hash',
    category: 'crypto',
    description: 'Compute cryptographic SHA-512 digest via Web Crypto API.',
    run: (input) => webCryptoDigest('SHA-512', input),
  },
  {
    id: 'sha1',
    name: 'SHA-1 Hash',
    category: 'crypto',
    description: 'Compute legacy SHA-1 fingerprint (non-security checksums).',
    run: (input) => webCryptoDigest('SHA-1', input),
  },
  {
    id: 'md5',
    name: 'MD5 Checksum',
    category: 'crypto',
    description: 'Compute legacy MD5 digest for file verification.',
    run: (input) => md5Hex(input),
  },
  {
    id: 'hmac_sha256',
    name: 'HMAC-SHA256',
    category: 'crypto',
    description: 'Sign input with a secret key using HMAC-SHA256.',
    args: [{ key: 'secret', label: 'Secret Key', type: 'text', defaultValue: '', placeholder: 'Enter key' }],
    run: (input, args) => hmacSha256Hex(input, String(args.secret || '')),
  },
  {
    id: 'crc32',
    name: 'CRC-32 Checksum',
    category: 'crypto',
    description: 'Compute fast 32-bit CRC checksum (IEEE 802.3).',
    run: (input) => crc32Hex(input),
  },

  // Inspect & Time (4)
  {
    id: 'unix_to_iso',
    name: 'Unix Timestamp → Date',
    category: 'inspect',
    description: 'Convert Unix seconds or milliseconds to ISO-8601 UTC date.',
    reverseOpId: 'iso_to_unix',
    run: (input) => {
      const n = Number(input.trim());
      if (!Number.isFinite(n)) throw new Error('Expected a numeric Unix timestamp.');
      const ms = Math.abs(n) < 1e12 ? n * 1000 : n;
      const d = new Date(ms);
      if (Number.isNaN(d.getTime())) throw new Error('Invalid timestamp value.');
      return `${d.toISOString()}\nLocal: ${d.toLocaleString()}`;
    },
  },
  {
    id: 'iso_to_unix',
    name: 'Date → Unix Timestamp',
    category: 'inspect',
    description: 'Convert an ISO or readable date string to Unix seconds & ms.',
    reverseOpId: 'unix_to_iso',
    run: (input) => {
      const ms = Date.parse(input.trim());
      if (Number.isNaN(ms)) throw new Error('Unable to parse date string.');
      return `Seconds: ${Math.floor(ms / 1000)}\nMilliseconds: ${ms}`;
    },
  },
  {
    id: 'entropy',
    name: 'Shannon Entropy',
    category: 'inspect',
    description: 'Estimate character entropy (bits/char & total bits).',
    run: (input) => {
      const res = calculateEntropy(input);
      return `Entropy: ${res.bitsPerChar.toFixed(3)} bits/char\nTotal bits: ${res.totalBits.toFixed(1)}\nStrength: ${res.rating}`;
    },
  },
  {
    id: 'text_stats',
    name: 'Text & Byte Stats',
    category: 'inspect',
    description: 'Count characters, UTF-8 bytes, words, and lines.',
    run: (input) => {
      const chars = Array.from(input).length;
      const bytes = encoder.encode(input).length;
      const words = input.trim() ? input.trim().split(/\s+/).length : 0;
      const lines = input ? input.split(/\r?\n/).length : 0;
      return `Characters: ${chars}\nUTF-8 Bytes: ${bytes}\nWords: ${words}\nLines: ${lines}`;
    },
  },
];

export const RECIPE_OP_MAP = new Map(RECIPE_OPERATIONS.map((op) => [op.id, op]));

export function getDefaultArgs(opId: string): Record<string, string | boolean> {
  const op = RECIPE_OP_MAP.get(opId);
  if (!op?.args) return {};
  const args: Record<string, string | boolean> = {};
  op.args.forEach((a) => {
    args[a.key] = a.defaultValue;
  });
  return args;
}

export async function runRecipePipeline(input: string, steps: RecipeStep[]): Promise<PipelineResult> {
  let current = input;
  const trace: StepTrace[] = [];

  for (const step of steps) {
    if (!step.enabled) continue;
    const op = RECIPE_OP_MAP.get(step.opId);
    if (!op) {
      trace.push({ uid: step.uid, opId: step.opId, name: step.opId, ok: false, error: 'Unknown operation', durationMs: 0 });
      return { output: current, trace, failedStepUid: step.uid };
    }
    const start = performance.now();
    try {
      current = await op.run(current, step.args);
      trace.push({
        uid: step.uid,
        opId: op.id,
        name: op.name,
        ok: true,
        durationMs: Math.round((performance.now() - start) * 100) / 100,
      });
    } catch (err) {
      trace.push({
        uid: step.uid,
        opId: op.id,
        name: op.name,
        ok: false,
        error: err instanceof Error ? err.message : 'Execution error',
        durationMs: Math.round((performance.now() - start) * 100) / 100,
      });
      return { output: current, trace, failedStepUid: step.uid };
    }
  }
  return { output: current, trace };
}

export function smartDetectFormat(input: string): SmartSuggestion[] {
  const trimmed = input.trim();
  if (!trimmed) return [];
  const suggestions: SmartSuggestion[] = [];

  // 1. JWT
  if (/^(Bearer\s+)?[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(trimmed)) {
    suggestions.push({
      id: 'jwt',
      label: 'JWT Decode',
      description: 'Detected 3-segment JSON Web Token',
      steps: [{ opId: 'jwt_decode' }],
    });
  }

  // 2. JSON
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      suggestions.push({
        id: 'json',
        label: 'JSON Prettify',
        description: 'Valid JSON detected',
        steps: [{ opId: 'json_prettify', args: { indent: '2' } }],
      });
    } catch {
      // ignore
    }
  }

  // 3. URL encoded
  if (/%[0-9A-Fa-f]{2}/.test(trimmed)) {
    suggestions.push({
      id: 'url',
      label: 'URL Decode',
      description: 'Percent-encoded characters found',
      steps: [{ opId: 'url_decode' }],
    });
  }

  // 4. Query string
  if (/^[a-zA-Z0-9_.-]+=[^&\s]*(&[a-zA-Z0-9_.-]+=[^&\s]*)+$/.test(trimmed.replace(/^\?/, ''))) {
    suggestions.push({
      id: 'qs',
      label: 'URL Query to JSON',
      description: 'Query parameters detected',
      steps: [{ opId: 'query_to_json' }],
    });
  }

  // 5. Base64
  if (trimmed.length >= 8 && trimmed.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(trimmed)) {
    try {
      const dec = base64ToUtf8(trimmed);
      let hasControl = false;
      for (let ci = 0; ci < dec.length; ci++) {
        const code = dec.charCodeAt(ci);
        if (code <= 0x08 || (code >= 0x0e && code <= 0x1f)) {
          hasControl = true;
          break;
        }
      }
      if (dec && !hasControl) {
        suggestions.push({
          id: 'b64',
          label: 'From Base64',
          description: 'Valid printable Base64 detected',
          steps: [{ opId: 'from_base64' }],
        });
      }
    } catch {
      // ignore
    }
  }

  // 6. Hex
  if (trimmed.length >= 8 && /^([0-9a-fA-F]{2}[\s:-]?){4,}$/.test(trimmed)) {
    suggestions.push({
      id: 'hex',
      label: 'From Hex',
      description: 'Hexadecimal byte sequence detected',
      steps: [{ opId: 'from_hex' }],
    });
  }

  // 7. Unix timestamp
  if (/^\d{10}(\d{3})?$/.test(trimmed)) {
    suggestions.push({
      id: 'ts',
      label: 'Unix Timestamp → Date',
      description: '10/13-digit epoch timestamp detected',
      steps: [{ opId: 'unix_to_iso' }],
    });
  }

  // 8. HTML entities
  if (/&(#\d+|#x[0-9a-fA-F]+|amp|lt|gt|quot|apos|nbsp);/.test(trimmed)) {
    suggestions.push({
      id: 'html',
      label: 'From HTML Entities',
      description: 'Encoded HTML entities detected',
      steps: [{ opId: 'html_decode' }],
    });
  }

  return suggestions;
}

// ── Safe URL serialization (recipe in ?recipe=, sensitive input in #hash) ───
export function encodeRecipeToQuery(steps: RecipeStep[]): string {
  const compact = steps.map((s) => ({ o: s.opId, e: s.enabled ? 1 : 0, a: s.args }));
  return utf8ToBase64Url(JSON.stringify(compact));
}

export function decodeRecipeFromQuery(encoded: string): RecipeStep[] {
  try {
    const parsed = JSON.parse(base64UrlToUtf8(encoded));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.o === 'string' && RECIPE_OP_MAP.has(item.o))
      .map((item, idx) => ({
        uid: `s_${idx}_${item.o}`,
        opId: item.o,
        enabled: item.e !== 0,
        args: { ...getDefaultArgs(item.o), ...(typeof item.a === 'object' && item.a ? item.a : {}) },
      }));
  } catch {
    return [];
  }
}

export function encodeHashInput(input: string): string {
  return `input=${utf8ToBase64Url(input)}`;
}

export function decodeHashInput(hash: string): string | null {
  const clean = hash.replace(/^#/, '');
  const match = clean.match(/(?:^|&)input=([^&]+)/);
  if (!match) return null;
  try {
    return base64UrlToUtf8(match[1]);
  } catch {
    return null;
  }
}

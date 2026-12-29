import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
  compressToUTF16,
  decompressFromUTF16,
} from 'lz-string';

const MAX_ENCODED_URL_CHARS = 12000;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeDecodedValue(val: unknown): unknown {
  if (val === null || val === undefined) return val;
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return val;
  }
  if (Array.isArray(val)) {
    return val.slice(0, 500).map(sanitizeDecodedValue);
  }
  if (typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      out[k] = sanitizeDecodedValue(v);
    }
    return out;
  }
  return undefined;
}

/**
 * Compresses arbitrary calculator state into a compact URL-safe token (?z=...).
 * Returns null if serialization fails or exceeds URL safety cap.
 */
export function encodeCompressedState<T>(state: T): string | null {
  try {
    const json = JSON.stringify(state);
    if (!json || json.length > 100_000) return null;
    const compressed = compressToEncodedURIComponent(json);
    if (!compressed || compressed.length > MAX_ENCODED_URL_CHARS) return null;
    return compressed;
  } catch {
    return null;
  }
}

/**
 * Decompresses and prototype-sanitizes a ?z=... URL snapshot payload.
 */
export function decodeCompressedState<T>(token: string | null | undefined): Partial<T> | null {
  if (!token || typeof token !== 'string' || token.length > MAX_ENCODED_URL_CHARS) {
    return null;
  }
  try {
    const raw = decompressFromEncodedURIComponent(token);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return sanitizeDecodedValue(parsed) as Partial<T>;
  } catch {
    return null;
  }
}

/**
 * Builds a complete shareable URL for the current location with compressed ?z= snapshot.
 */
export function buildCompressedShareUrl<T>(
  baseUrl: string,
  state: T,
  extraParams?: Record<string, string>
): string {
  try {
    const url = new URL(baseUrl);
    // Remove previous z snapshot before encoding cleanly
    url.searchParams.delete('z');
    if (extraParams) {
      for (const [k, v] of Object.entries(extraParams)) {
        url.searchParams.set(k, v);
      }
    }
    const token = encodeCompressedState(state);
    if (token) {
      url.searchParams.set('z', token);
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}

/**
 * UTF-16 compression helpers for storing large tool snapshots in localStorage.
 */
export function compressForStorage<T>(value: T): string | null {
  try {
    return compressToUTF16(JSON.stringify(value));
  } catch {
    return null;
  }
}

export function decompressFromStorage<T>(compressed: string | null | undefined): T | null {
  if (!compressed) return null;
  try {
    const json = decompressFromUTF16(compressed);
    if (!json) return null;
    return sanitizeDecodedValue(JSON.parse(json)) as T;
  } catch {
    return null;
  }
}

export type RateSource = 'cdn' | 'pages-dev' | 'snapshot' | 'offline-fallback';

export interface ExchangeRateResult {
  rate: number;
  date: string;
  source: RateSource;
}

export interface SnapshotPayload {
  date: string;
  source?: string;
  updatedAt?: string;
  bases: Record<string, Record<string, number>>;
}

// Emergency offline fallback rates relative to USD (1.0)
export const OFFLINE_FALLBACK_USD_RATES: Record<string, number> = {
  usd: 1.0,
  eur: 0.92,
  gbp: 0.78,
  ils: 3.65,
  jpy: 155.0,
  aud: 1.52,
  cad: 1.38,
  chf: 0.9,
  cny: 7.25,
  inr: 83.5,
  rub: 97.0,
  sar: 3.75,
  aed: 3.67,
  brl: 5.7,
  mxn: 20.2,
  try: 34.2,
  sgd: 1.35,
  btc: 0.0000105,
  eth: 0.00031,
  sol: 0.0052,
  xau: 0.00037,
  xag: 0.032,
};

const CDN_ENDPOINTS: Array<{ source: 'cdn' | 'pages-dev'; buildUrl: (base: string) => string }> = [
  {
    source: 'cdn',
    buildUrl: (base) =>
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${base}.json`,
  },
  {
    source: 'pages-dev',
    buildUrl: (base) =>
      `https://latest.currency-api.pages.dev/v1/currencies/${base}.json`,
  },
];

const memoryCache = new Map<string, { date: string; source: 'cdn' | 'pages-dev'; rates: Record<string, number>; fetchedAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

function isValidRate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function clearExchangeRateCache(): void {
  memoryCache.clear();
}

export function computeCrossRateFromSnapshot(
  snapshot: SnapshotPayload,
  fromCode: string,
  toCode: string,
): number | null {
  const from = fromCode.toLowerCase();
  const to = toCode.toLowerCase();
  if (from === to) return 1;

  // Direct lookup if base exists in snapshot
  const directBase = snapshot.bases?.[from];
  if (directBase && isValidRate(directBase[to])) {
    return directBase[to];
  }

  // Cross-rate via any shared snapshot base (prefer usd, then eur, then ils)
  const preferredBases = ['usd', 'eur', 'ils', ...Object.keys(snapshot.bases || {})];
  for (const base of preferredBases) {
    const table = snapshot.bases?.[base];
    if (!table) continue;
    const baseToFrom = base === from ? 1 : table[from];
    const baseToTarget = base === to ? 1 : table[to];
    if (isValidRate(baseToFrom) && isValidRate(baseToTarget)) {
      return baseToTarget / baseToFrom;
    }
  }

  return null;
}

/**
 * Fetches an exchange rate using fawazahmed0/exchange-api:
 * 1. Primary jsDelivr CDN
 * 2. Fallback Cloudflare Pages CDN (pages.dev)
 * 3. Daily static snapshot (/data/rates.json)
 * 4. Built-in offline USD table
 */
export async function fetchExchangeRate(
  fromCode: string,
  toCode: string,
  options?: { forceRefresh?: boolean; fetchImpl?: typeof fetch },
): Promise<ExchangeRateResult> {
  const from = fromCode.trim().toLowerCase();
  const to = toCode.trim().toLowerCase();
  const today = new Date().toISOString().split('T')[0];

  if (from === to) {
    return { rate: 1, date: today, source: 'cdn' };
  }

  const doFetch = options?.fetchImpl || fetch;

  // Check short-lived in-memory cache
  if (!options?.forceRefresh) {
    const cached = memoryCache.get(from);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS && isValidRate(cached.rates[to])) {
      return {
        rate: cached.rates[to],
        date: cached.date,
        source: cached.source,
      };
    }
  }

  // 1 & 2. Try primary jsDelivr CDN, then Cloudflare Pages fallback CDN
  for (const endpoint of CDN_ENDPOINTS) {
    try {
      const response = await doFetch(endpoint.buildUrl(from));
      if (!response.ok) continue;
      const data = await response.json();
      const baseMap = data?.[from];
      if (!baseMap || typeof baseMap !== 'object') continue;
      const candidate = Number(baseMap[to]);
      if (!isValidRate(candidate)) continue;

      const date = typeof data.date === 'string' ? data.date : today;
      const normalizedRates: Record<string, number> = {};
      for (const [k, v] of Object.entries(baseMap)) {
        const num = Number(v);
        if (isValidRate(num)) {
          normalizedRates[k.toLowerCase()] = num;
        }
      }
      memoryCache.set(from, {
        date,
        source: endpoint.source,
        rates: normalizedRates,
        fetchedAt: Date.now(),
      });

      return {
        rate: candidate,
        date,
        source: endpoint.source,
      };
    } catch {
      // Continue to next fallback endpoint
    }
  }

  // 3. Static daily snapshot bundled in /data/rates.json
  try {
    const snapRes = await doFetch('/data/rates.json');
    if (snapRes.ok) {
      const snapshot = (await snapRes.json()) as SnapshotPayload;
      const crossRate = computeCrossRateFromSnapshot(snapshot, from, to);
      if (isValidRate(crossRate)) {
        return {
          rate: crossRate,
          date: typeof snapshot.date === 'string' ? snapshot.date : today,
          source: 'snapshot',
        };
      }
    }
  } catch {
    // Continue to emergency offline fallback
  }

  // 4. Built-in offline USD table
  const fromBase = OFFLINE_FALLBACK_USD_RATES[from] || 1;
  const toBase = OFFLINE_FALLBACK_USD_RATES[to] || 1;
  return {
    rate: toBase / fromBase,
    date: '',
    source: 'offline-fallback',
  };
}

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clearExchangeRateCache,
  computeCrossRateFromSnapshot,
  fetchExchangeRate,
  type SnapshotPayload,
} from './exchangeRates';

function mockResponse(ok: boolean, body: unknown): Response {
  return {
    ok,
    json: async () => body,
  } as unknown as Response;
}

describe('exchangeRates client (fawazahmed0/exchange-api)', () => {
  beforeEach(() => {
    clearExchangeRateCache();
  });

  it('uses primary jsDelivr CDN when available', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      mockResponse(true, { date: '2026-12-24', usd: { ils: 3.72, eur: 0.91 } }),
    );
    const result = await fetchExchangeRate('USD', 'ILS', { fetchImpl: fetchMock, forceRefresh: true });
    expect(result).toEqual({ rate: 3.72, date: '2026-12-24', source: 'cdn' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('cdn.jsdelivr.net');
  });

  it('falls back to Cloudflare Pages CDN when jsDelivr fails', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce(mockResponse(true, { date: '2026-12-24', usd: { eur: 0.93 } }));

    const result = await fetchExchangeRate('USD', 'EUR', { fetchImpl: fetchMock, forceRefresh: true });
    expect(result).toEqual({ rate: 0.93, date: '2026-12-24', source: 'pages-dev' });
    expect(String(fetchMock.mock.calls[1][0])).toContain('currency-api.pages.dev');
  });

  it('falls back to /data/rates.json snapshot and computes cross-rates', async () => {
    const snapshot: SnapshotPayload = {
      date: '2026-12-23',
      bases: {
        usd: { usd: 1, eur: 0.92, gbp: 0.78, ils: 3.68 },
      },
    };
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('jsdelivr down'))
      .mockRejectedValueOnce(new Error('pages down'))
      .mockResolvedValueOnce(mockResponse(true, snapshot));

    const result = await fetchExchangeRate('EUR', 'ILS', { fetchImpl: fetchMock, forceRefresh: true });
    expect(result.source).toBe('snapshot');
    expect(result.date).toBe('2026-12-23');
    expect(result.rate).toBeCloseTo(3.68 / 0.92, 6);
    expect(computeCrossRateFromSnapshot(snapshot, 'GBP', 'ILS')).toBeCloseTo(3.68 / 0.78, 6);
  });

  it('returns offline-fallback when all network sources fail', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    const result = await fetchExchangeRate('USD', 'ILS', { fetchImpl: fetchMock, forceRefresh: true });
    expect(result.source).toBe('offline-fallback');
    expect(result.rate).toBeGreaterThan(0);
  });
});

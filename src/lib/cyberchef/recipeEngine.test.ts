import { describe, it, expect } from 'vitest';
import {
  RECIPE_OPERATIONS,
  runRecipePipeline,
  smartDetectFormat,
  decodeJwtDetailed,
  encodeRecipeToQuery,
  decodeRecipeFromQuery,
  encodeHashInput,
  decodeHashInput,
  md5Hex,
  crc32Hex,
  calculateEntropy,
  utf8ToBase64Url,
  type RecipeStep,
} from './recipeEngine';

describe('Data Recipe Engine (CyberChef-inspired)', () => {
  it('registers at least 35 modular operations across 5 families', () => {
    expect(RECIPE_OPERATIONS.length).toBeGreaterThanOrEqual(35);
    const categories = new Set(RECIPE_OPERATIONS.map((o) => o.category));
    expect(categories).toEqual(new Set(['encoding', 'formats', 'text', 'crypto', 'inspect']));
  });

  it('round-trips UTF-8 / Hebrew Base64, Base64URL, URL, Hex, Binary, and HTML entities', async () => {
    const sample = 'שלום GlobalCalc <2026> & "100%"';
    const pairs: Array<[string, string]> = [
      ['to_base64', 'from_base64'],
      ['to_base64url', 'from_base64url'],
      ['url_encode', 'url_decode'],
      ['to_hex', 'from_hex'],
      ['to_binary', 'from_binary'],
      ['html_encode', 'html_decode'],
      ['unicode_escape', 'unicode_unescape'],
    ];

    for (const [enc, dec] of pairs) {
      const res = await runRecipePipeline(sample, [
        { uid: '1', opId: enc, enabled: true, args: {} },
        { uid: '2', opId: dec, enabled: true, args: {} },
      ]);
      expect(res.failedStepUid, `Round-trip failed for ${enc}/${dec}`).toBeUndefined();
      expect(res.output).toBe(sample);
    }
  });

  it('computes accurate MD5, CRC32, and SHA-256 digests', async () => {
    expect(md5Hex('hello')).toBe('5d41402abc4b2a76b9719d911017c592');
    expect(crc32Hex('123456789')).toBe('cbf43926');
    const shaRes = await runRecipePipeline('hello', [
      { uid: 'h1', opId: 'sha256', enabled: true, args: {} },
    ]);
    expect(shaRes.output).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');
  });

  it('decodes JWT payloads and detects format automatically', () => {
    const header = utf8ToBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = utf8ToBase64Url(JSON.stringify({ sub: '42', name: 'Dan', exp: 4102444800 }));
    const token = `${header}.${payload}.signatureXYZ`;

    const decoded = decodeJwtDetailed(token);
    expect(decoded.validFormat).toBe(true);
    expect(decoded.alg).toBe('HS256');
    expect(decoded.payload?.name).toBe('Dan');
    expect(decoded.isExpired).toBe(false);

    const detected = smartDetectFormat(token);
    expect(detected.some((s) => s.id === 'jwt')).toBe(true);
  });

  it('serializes recipe steps to query string and sensitive input to hash safely', () => {
    const steps: RecipeStep[] = [
      { uid: 'a', opId: 'from_base64', enabled: true, args: {} },
      { uid: 'b', opId: 'json_prettify', enabled: false, args: { indent: '4' } },
    ];
    const encoded = encodeRecipeToQuery(steps);
    const restored = decodeRecipeFromQuery(encoded);
    expect(restored.length).toBe(2);
    expect(restored[0].opId).toBe('from_base64');
    expect(restored[1].enabled).toBe(false);
    expect(restored[1].args.indent).toBe('4');

    const hash = encodeHashInput('secret-token-שלום');
    expect(decodeHashInput(hash)).toBe('secret-token-שלום');
  });

  it('reports per-step errors gracefully and estimates Shannon entropy', async () => {
    const res = await runRecipePipeline('{invalid-json', [
      { uid: 'j1', opId: 'json_prettify', enabled: true, args: { indent: '2' } },
    ]);
    expect(res.failedStepUid).toBe('j1');
    expect(res.trace[0].ok).toBe(false);

    const low = calculateEntropy('aaaaaaaaaa');
    const high = calculateEntropy('aB3$xY9!pQ2#mZ7&vK4*nW8');
    expect(low.rating).toBe('low');
    expect(high.bitsPerChar).toBeGreaterThan(low.bitsPerChar);
  });
});

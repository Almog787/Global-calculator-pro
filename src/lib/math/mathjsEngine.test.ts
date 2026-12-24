import { describe, it, expect } from 'vitest';
import { computeSymbolicDerivative, evaluateMathExpression } from './mathjsEngine';

describe('mathjsEngine (lazy sandboxed josdejong/mathjs)', () => {
  it('evaluates numeric expressions with high precision and fractions', async () => {
    const sum = await evaluateMathExpression('0.1 + 0.2');
    expect(sum.error).toBeNull();
    expect(sum.result).toBe('0.3');

    const frac = await evaluateMathExpression('1/4 + 1/2');
    expect(frac.error).toBeNull();
    expect(frac.fraction).toBe('3/4');
  });

  it('computes simplified form and symbolic derivatives', async () => {
    const res = await evaluateMathExpression('x^2 + 3*x + 2', { x: 2 });
    expect(res.error).toBeNull();
    expect(res.numericValue).toBeCloseTo(12, 8);
    expect(res.derivative).toContain('x');

    const deriv = await computeSymbolicDerivative('x^3 - 3*x', 'x');
    expect(deriv).toBe('3 * x ^ 2 - 3');
  });

  it('blocks disallowed tokens such as import and createUnit', async () => {
    const blocked = await evaluateMathExpression('import("evil")');
    expect(blocked.error).not.toBeNull();

    const blockedUnit = await evaluateMathExpression('createUnit("foo")');
    expect(blockedUnit.error).not.toBeNull();
  });
});

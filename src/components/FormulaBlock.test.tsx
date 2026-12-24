import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import FormulaBlock from './FormulaBlock';

describe('FormulaBlock (KaTeX)', () => {
  it('renders an LTR container with readable fallback text during SSR', () => {
    const html = renderToStaticMarkup(
      <FormulaBlock tex="M = P \cdot \frac{r(1+r)^{n}}{(1+r)^{n}-1}" fallbackText="M = P * r" />,
    );
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('M = P * r');
  });

  it('produces valid KaTeX HTML for static prerendering and handles malformed TeX safely', () => {
    const valid = katex.renderToString('M = P \\cdot \\frac{r(1+r)^{n}}{(1+r)^{n}-1}', {
      displayMode: true,
      throwOnError: false,
      trust: false,
      strict: 'ignore',
    });
    expect(valid).toContain('katex');
    expect(valid).toContain('katex-display');

    const malformed = katex.renderToString('\\frac{1}{', {
      displayMode: true,
      throwOnError: false,
      trust: false,
      strict: 'ignore',
    });
    expect(malformed).toContain('katex');
  });

  it('renders plain text when no TeX is supplied and returns empty when both are missing', () => {
    const html = renderToStaticMarkup(<FormulaBlock fallbackText="BMI = W / H^2" />);
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('BMI = W / H^2');
    expect(renderToStaticMarkup(<FormulaBlock />)).toBe('');
  });
});
